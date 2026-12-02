import type { GeneratorMode } from '../models/generator.types';

/**
 * Raw command-line arguments before framework configuration
 * validation and generator option construction.
 */
export interface CliArguments {
    help: boolean;
    brand?: string;
    channel?: string;
    product?: string;
    pageName?: string;
    mode?: GeneratorMode;
    outputDirectory?: string;
    cdpEndpoint?: string;
    tabIndex?: number;
    urlContains?: string;
    titleContains?: string;
    only?: string;
    exclude?: string;
    dryRun: boolean;
    verbose: boolean;
}

export const REQUIRED_OPTIONS = [
    '--brand',
    '--channel',
    '--product',
    '--page',
    '--mode',
] as const;

const VALUE_OPTIONS = new Set([
    ...REQUIRED_OPTIONS,
    '--output',
    '--cdp',
    '--tab',
    '--url-contains',
    '--title-contains',
    '--only',
    '--exclude',
]);

const FLAG_OPTIONS = new Set([
    '--dry-run',
    '--verbose',
    '--help',
    '-h',
]);

function readValue(
    args: readonly string[],
    index: number,
    flag: string,
): string {
    const value = args[index + 1];

    if (!value || value.startsWith('-') || !value.trim()) {
        throw new Error(
            `Invalid or missing value for ${flag}.`,
        );
    }

    return value.trim();
}

function parseTabIndex(value: string): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 0) {
        throw new Error(
            `Invalid --tab value "${value}". ` +
            'Expected a non-negative integer.',
        );
    }

    return parsed;
}

function parseMode(value: string): GeneratorMode {
    const normalized = value.toLowerCase();

    if (
        normalized !== 'create' &&
        normalized !== 'update' &&
        normalized !== 'dry-run'
    ) {
        throw new Error(
            `Invalid --mode "${value}". ` +
            'Allowed: create, update, dry-run.',
        );
    }

    return normalized;
}

/**
 * Parse supported CLI options without accessing the browser,
 * filesystem or framework configuration.
 */
export function parseCliArguments(
    args: readonly string[],
): CliArguments {
    const parsed: CliArguments = {
        help: false,
        dryRun: false,
        verbose: false,
    };

    const seen = new Set<string>();

    for (let index = 0; index < args.length; index++) {
        const flag = args[index];

        if (
            !VALUE_OPTIONS.has(flag) &&
            !FLAG_OPTIONS.has(flag)
        ) {
            throw new Error(
                `Unknown argument "${flag}". Use --help for usage.`,
            );
        }

        const normalizedFlag = flag === '-h' ? '--help' : flag;

        if (seen.has(normalizedFlag)) {
            throw new Error(
                `Duplicate option "${normalizedFlag}" is not allowed.`,
            );
        }

        seen.add(normalizedFlag);

        if (FLAG_OPTIONS.has(flag)) {
            switch (normalizedFlag) {
                case '--help':
                    parsed.help = true;
                    break;
                case '--dry-run':
                    parsed.dryRun = true;
                    break;
                case '--verbose':
                    parsed.verbose = true;
                    break;
            }
            continue;
        }

        const value = readValue(args, index++, flag);

        switch (flag) {
            case '--brand':
                parsed.brand = value;
                break;
            case '--channel':
                parsed.channel = value;
                break;
            case '--product':
                parsed.product = value;
                break;
            case '--page':
                parsed.pageName = value;
                break;
            case '--mode':
                parsed.mode = parseMode(value);
                break;
            case '--output':
                parsed.outputDirectory = value;
                break;
            case '--cdp':
                parsed.cdpEndpoint = value;
                break;
            case '--tab':
                parsed.tabIndex = parseTabIndex(value);
                break;
            case '--url-contains':
                parsed.urlContains = value;
                break;
            case '--title-contains':
                parsed.titleContains = value;
                break;
            case '--only':
                parsed.only = value;
                break;
            case '--exclude':
                parsed.exclude = value;
                break;
        }
    }

    return parsed;
}
