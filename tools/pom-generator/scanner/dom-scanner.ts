import type {
    ElementGroup,
    GenerationScope,
    PageScan,
    ScannedElement,
} from '../models/generator.types';

import { rankLocators } from '../core/locator-strategy';
import {
    candidateDiagnostic,
    type DomScanDiagnostics,
    type ScanCandidateDiagnostic,
} from './scan-diagnostics';
import { detectGroups } from './group-detector';
import { normalizeElement } from './element-normalizer';
import { detectRepeatableGroups } from './repeatable-group-detector';
import {
    collectRepeatableGroups,
    filterScopedRepeatables,
    filterValidatedRepeatables,
    findRepeatableMembership,
    getActiveRepeatableGroups,
} from './repeatable-group-processor';
import { validateRadioGroups } from './radio-group-validator';
import { resolveDomScope } from './dom-scope-resolver';

export interface DomScanOptions {
    pageName: string;
    url?: string;
    includeHidden?: boolean;
    scope?: GenerationScope;
}

export interface DomScanResult {
    scan: PageScan;
    warnings: string[];
    diagnostics: DomScanDiagnostics;
}

const INTERACTIVE_SELECTOR = [
    'input:not([type="hidden"])',
    'textarea',
    'select',
    'button',
    'a[href]',
    '[role="button"]',
    '[role="link"]',
    '[role="checkbox"]',
    '[role="radio"]',
    '[role="combobox"]',
].join(', ');

function clean(value: string | null | undefined): string {
    return (value ?? '').replace(/\s+/g, ' ').trim();
}

function collectInteractiveElements(
    root: ParentNode,
): Element[] {
    return Array.from(
        root.querySelectorAll(INTERACTIVE_SELECTOR),
    );
}

function collectElementWarnings(
    elements: readonly ScannedElement[],
): string[] {
    const warnings: string[] = [];
    const byId = new Map<string, number>();

    for (const element of elements) {
        const id = element.fingerprint.id;

        if (id) {
            byId.set(id, (byId.get(id) ?? 0) + 1);
        }
    }

    for (const [id, count] of byId) {
        if (count > 1) {
            warnings.push(
                `Duplicate DOM id "${id}" found ${count} times.`,
            );
        }
    }

    return warnings;
}

function getPageUrl(
    root: ParentNode,
    supplied?: string,
): string {
    if (supplied) return supplied;

    const doc = root instanceof Document
        ? root
        : root.ownerDocument;

    return doc?.location?.href ?? '';
}

function describeScopeContainer(element: Element): string {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const classes = Array.from(element.classList)
        .map((name) => `.${name}`)
        .join('');

    return `${tag}${id}${classes}`;
}

export function scanDom(
    root: ParentNode,
    options: DomScanOptions,
): DomScanResult {
    const warnings: string[] = [];

    const generationScope = resolveDomScope(
        root,
        options.scope,
    );

    warnings.push(...generationScope.warnings);

    const groupResult = detectGroups(root);
    const repeatableResult = detectRepeatableGroups(root);

    warnings.push(...repeatableResult.warnings);


    const controls = collectInteractiveElements(root);

    const validatedRepeatables = filterValidatedRepeatables(
        repeatableResult.groups,
        root,
        warnings,
    );

    const scopedRepeatables =
        generationScope.scope !== undefined
            ? filterScopedRepeatables(
                validatedRepeatables,
                controls,
                generationScope.includes,
                warnings,
            )
            : validatedRepeatables;

    const repeatableGroups = collectRepeatableGroups(
        scopedRepeatables,
        warnings,
    );

    const activeRepeatables = getActiveRepeatableGroups(
        scopedRepeatables,
        repeatableGroups,
    );

    if (
        generationScope.scope !== undefined &&
        !controls.some((control) => generationScope.includes(control))
    ) {
        throw new Error(
            'Generation scope (--only / --exclude) contains no ' +
            'interactive candidates. Adjust or remove the scope filters.',
        );
    }

    const elements: ScannedElement[] = [];
    const candidates: ScanCandidateDiagnostic[] = [];


    for (const [index, control] of controls.entries()) {
        if (!generationScope.includes(control)) {
            continue;
        }

        const membership = findRepeatableMembership(
            control,
            activeRepeatables,
        );

        const normalized = normalizeElement(control, {
            temporaryId: `scan_${String(index + 1).padStart(4, '0')}`,
            groups: groupResult.detected,
            ...(membership
                ? {
                    repeatableGroupKey: membership.group.key,
                    repeatableInstance: membership.instance,
                }
                : {}),
        });

        if (
            !options.includeHidden &&
            normalized.visibility !== 'visible'
        ) {
            candidates.push({
                ...candidateDiagnostic(normalized, 'hidden'),
                reason: `Visibility: ${normalized.visibility}`,
            });
            continue;
        }

        const locatorScope = membership
            ? membership.section
            : control.ownerDocument;

        const ranking = rankLocators(
            control,
            normalized,
            { scope: locatorScope },
        );

        warnings.push(...ranking.warnings);

        if (!ranking.locators) {
            const reason = membership
                ? 'No unique, stable locator within repeatable section.'
                : 'No unique, stable locator.';

            warnings.push(
                `Skipped ${normalized.temporaryId}: ${reason}`,
            );

            candidates.push({
                ...candidateDiagnostic(normalized, 'rejected'),
                evaluations: ranking.evaluations,
                reason,
            });
            continue;
        }

        const ranked: ScannedElement = {
            ...normalized,
            locators: ranking.locators,
        };

        elements.push(ranked);

        candidates.push({
            ...candidateDiagnostic(ranked, 'accepted'),
            locator: ranking.locators.primary,
        });
    }

    warnings.push(...collectElementWarnings(elements));


    const radioGroupValidation = validateRadioGroups(
        groupResult.detected,
        root,
        generationScope.scope !== undefined
            ? generationScope.includes
            : undefined,
    );

    warnings.push(...radioGroupValidation.warnings);

    const groups: ElementGroup[] = radioGroupValidation.groups;

    const scan: PageScan = {
        pageName: clean(options.pageName),
        url: getPageUrl(root, options.url),
        scannedAt: new Date().toISOString(),
        ...(generationScope.scope !== undefined
            ? { scope: generationScope.scope }
            : {}),
        elements,
        groups,
        repeatableGroups,
    };

    const diagnostics: DomScanDiagnostics = {
        candidates,
        total: candidates.length,
        accepted: elements.length,
        hidden: candidates.filter(
            (item) => item.status === 'hidden',
        ).length,
        rejected: candidates.filter(
            (item) => item.status === 'rejected',
        ).length,
        ...(generationScope.scope !== undefined
            ? {
                scope: {
                    requested: generationScope.scope,
                    totalCandidates: controls.length,
                    includedCandidates: candidates.length,
                    excludedCandidates:
                        controls.length - candidates.length,
                    onlyContainers:
                        generationScope.onlyContainers.length,
                    excludedContainers:
                        generationScope.excludedContainers.length,
                    matches: generationScope.matches.map(
                        (match) => ({
                            mode: match.mode,
                            expression: match.expression.raw,
                            matchedContainers: match.elements.length,
                            containers: match.elements.map(
                                describeScopeContainer,
                            ),
                        }),
                    ),
                    warnings: warnings.filter(
                        (warning) =>
                            warning.startsWith('Scope ') ||
                            warning.includes(
                                'outside the generation scope',
                            ),
                    ),
                },
            }
            : {}),
    };

    return {
        scan,
        warnings,
        diagnostics,
    };
}
