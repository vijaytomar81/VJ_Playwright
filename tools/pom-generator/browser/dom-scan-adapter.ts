import { resolve } from 'node:path';
import { build } from 'esbuild';
import type { Page } from '@playwright/test';
import type { PageScan } from '../models/generator.types';
import type {
    DomScanDiagnostics,
} from '../scanner/scan-diagnostics';
import type {
    BrowserScanAdapter,
} from '../core/generator-service';

interface BrowserScanPayload {
    scan?: PageScan;
    warnings?: string[];
    diagnostics?: DomScanDiagnostics;
    error?: string;
}

interface BrowserScannerApi {
    scan(pageName: string, url: string): BrowserScanPayload;
}

export interface DomScanAdapterOptions {
    /**
     * Absolute path to the browser scanner entry module.
     * Defaults to the V2 scanner bridge entry.
     */
    entryFile?: string;

    /**
     * Fail if the scanner reports warnings.
     * Normally warnings are diagnostic, not fatal.
     */
    failOnWarnings?: boolean;

    /**
     * Optional Node-side callback for scanner diagnostics.
     * The adapter itself never writes to the terminal.
     */
    onDiagnostics?: (diagnostics: DomScanDiagnostics) => void;
}

const GLOBAL_NAME = '__pomGeneratorDomScannerV2';

function defaultEntryFile(): string {
    return resolve(
        'tools/pom-generator/browser/dom-scan-entry.ts',
    );
}

async function bundleScanner(entryFile: string): Promise<string> {
    const result = await build({
        entryPoints: [entryFile],
        bundle: true,
        write: false,
        platform: 'browser',
        format: 'iife',
        globalName: GLOBAL_NAME,
        target: ['es2022'],
        logLevel: 'silent',
        legalComments: 'none',
    });

    const output = result.outputFiles?.[0];

    if (!output) {
        throw new Error(
            'Browser scanner bundling produced no JavaScript output.',
        );
    }

    return output.text;
}

function validateScan(
    payload: BrowserScanPayload,
    pageName: string,
): PageScan {
    if (payload.error) {
        throw new Error(
            `Browser DOM scan failed: ${payload.error}`,
        );
    }

    const scan = payload.scan;

    if (!scan || typeof scan !== 'object') {
        throw new Error('Browser scanner returned no PageScan.');
    }

    if (scan.pageName !== pageName) {
        throw new Error(
            `Scanner returned "${scan.pageName}" ` +
            `instead of "${pageName}".`,
        );
    }

    if (
        !Array.isArray(scan.elements) ||
        !Array.isArray(scan.groups) ||
        !Array.isArray(scan.repeatableGroups)
    ) {
        throw new Error(
            'Browser scanner returned an invalid PageScan structure.',
        );
    }

    if (!scan.scannedAt || typeof scan.url !== 'string') {
        throw new Error(
            'Browser scanner omitted required scan metadata.',
        );
    }

    return scan;
}

async function validateLiveRadioGroups(
    page: Page,
    scan: PageScan,
): Promise<void> {
    for (const group of scan.groups) {
        const candidate = group.locator?.primary;

        if (
            !candidate ||
            candidate.strategy !== 'role' ||
            (candidate.role !== 'group' &&
                candidate.role !== 'radiogroup')
        ) {
            continue;
        }

        const reject = (reason: string): void => {
            delete group.locator;
            console.warn(
                `[POM] Radio group "${group.name}": ${reason}`,
            );
        };

        const name = candidate.name;

        if (!name || candidate.exact !== true) {
            reject('Missing accessible name or exact matching.');
            continue;
        }

        const locator = page.getByRole(candidate.role, {
            name,
            exact: true,
        });

        const count = await locator.count();

        if (count !== 1) {
            reject(
                `Expected one Playwright match, found ${count}.`,
            );
            continue;
        }

        const radios = locator.getByRole('radio');
        const radioCount = await radios.count();

        if (radioCount === 0) {
            reject('No accessible radio options found.');
            continue;
        }

        const optionNames = await radios.evaluateAll((elements) => {
            const clean = (
                value: string | null | undefined,
            ): string => (value ?? '').replace(/\s+/g, ' ').trim();

            return elements.map((element) => {
                const ids = clean(
                    element.getAttribute('aria-labelledby'),
                ).split(/\s+/).filter(Boolean);

                if (ids.length > 0) {
                    const referenced = ids.map((id) =>
                        clean(
                            element.ownerDocument
                                .getElementById(id)?.textContent,
                        ),
                    );

                    if (referenced.every(Boolean)) {
                        return referenced.join(' ');
                    }
                }

                const ariaLabel = clean(
                    element.getAttribute('aria-label'),
                );

                if (ariaLabel) return ariaLabel;

                if (element instanceof HTMLInputElement) {
                    return Array.from(element.labels ?? [])
                        .map((label) => clean(label.textContent))
                        .filter(Boolean)
                        .join(' ');
                }

                return clean(element.textContent);
            });
        });

        const normalized = optionNames.map((optionName) =>
            optionName.toLowerCase(),
        );

        if (optionNames.length !== radioCount) {
            reject(
                'Radio option count changed during validation.',
            );
            continue;
        }

        if (
            normalized.some((optionName) => !optionName) ||
            new Set(normalized).size !== normalized.length
        ) {
            reject('Radio option names are empty or duplicated.');
            continue;
        }

        let optionError: string | undefined;

        for (const optionName of optionNames) {
            const option = locator.getByRole('radio', {
                name: optionName,
                exact: true,
            });

            const optionCount = await option.count();

            if (optionCount !== 1) {
                optionError =
                    `Option "${optionName}" expected one exact ` +
                    `Playwright match, found ${optionCount}.`;
                break;
            }
        }

        if (optionError) {
            reject(optionError);
            continue;
        }

        if (
            await locator.count() !== 1 ||
            await radios.count() !== radioCount
        ) {
            reject('Radio group changed during validation.');
            continue;
        }

        console.log(
            `[POM] Validated radio group "${group.name}" ` +
            `with options: ${optionNames.join(', ')}`,
        );
    }
}

/**
 * Create a Playwright-to-browser-DOM scanner adapter.
 *
 * The browser receives bundled JavaScript, not Node objects.
 * The scanner executes against the live document.
 */
export function createDomScanAdapter(
    options: DomScanAdapterOptions = {},
): BrowserScanAdapter {
    const entryFile = options.entryFile ?? defaultEntryFile();

    let bundlePromise: Promise<string> | undefined;

    return async (page: Page, pageName: string): Promise<PageScan> => {
        bundlePromise ??= bundleScanner(entryFile);

        const script = await bundlePromise;

        // Add the bundle to the currently selected tab.
        // No page navigation is performed.
        await page.addScriptTag({ content: script });

        const payload = await page.evaluate(
            ({ globalName, requestedPageName }) => {
                const registry = window as unknown as Record<
                    string,
                    BrowserScannerApi | undefined
                >;

                const api = registry[globalName];

                if (!api || typeof api.scan !== 'function') {
                    return {
                        error: 'Injected scanner API was not found.',
                    };
                }

                try {
                    return api.scan(
                        requestedPageName,
                        window.location.href,
                    );
                } catch (error) {
                    return {
                        error: error instanceof Error
                            ? error.message
                            : String(error),
                    };
                }
            },
            {
                globalName: GLOBAL_NAME,
                requestedPageName: pageName,
            },
        );

        const scan = validateScan(payload, pageName);

        await validateLiveRadioGroups(page, scan);

        if (
            options.failOnWarnings &&
            (payload.warnings?.length ?? 0) > 0
        ) {
            throw new Error(
                `DOM scanner reported warnings:\n` +
                payload.warnings!.join('\n'),
            );
        }

        if (options.onDiagnostics) {
            if (!payload.diagnostics) {
                throw new Error(
                    'Browser scanner returned no diagnostics.',
                );
            }

            options.onDiagnostics(payload.diagnostics);
        }

        return scan;
    };
}
