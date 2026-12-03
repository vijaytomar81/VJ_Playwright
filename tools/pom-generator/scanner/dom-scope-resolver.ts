import type { GenerationScope } from '../models/generator.types';
import {
    parseScopeExpressions,
    resolveScopeExpression,
    type ScopeExpression,
} from './dom-scope-matcher';

export type ScopeMode = 'only' | 'exclude';

export interface ScopeExpressionMatch {
    mode: ScopeMode;
    expression: ScopeExpression;
    elements: readonly Element[];
}

export interface ResolvedDomScope {
    scope?: GenerationScope;
    onlyContainers: readonly Element[];
    excludedContainers: readonly Element[];
    matches: readonly ScopeExpressionMatch[];
    warnings: readonly string[];
    includes(element: Element): boolean;
}

interface ScopeResolution {
    containers: Element[];
    matches: ScopeExpressionMatch[];
}

/**
 * Resolve every expression independently so that
 * unmatched expressions can be reported individually.
 *
 * Element references are deduplicated across expressions.
 */
function resolveExpressions(
    root: ParentNode,
    input: string | undefined,
    mode: ScopeMode,
    warnings: string[],
): ScopeResolution {
    const containers = new Set<Element>();
    const matches: ScopeExpressionMatch[] = [];

    if (input === undefined) {
        return {
            containers: [],
            matches,
        };
    }

    const expressions = parseScopeExpressions(input);

    for (const expression of expressions) {
        const elements = resolveScopeExpression(
            root,
            expression,
        );

        matches.push({
            mode,
            expression,
            elements,
        });

        if (elements.length === 0) {
            warnings.push(
                `Scope ${mode.toUpperCase()} expression ` +
                `"${expression.raw}" matched no DOM elements.`,
            );
        }

        for (const element of elements) {
            containers.add(element);
        }
    }

    return {
        containers: Array.from(containers),
        matches,
    };
}

/**
 * An element belongs to a scope when it is itself
 * a matched element or a descendant of one.
 */
function belongsToContainers(
    element: Element,
    containers: readonly Element[],
): boolean {
    return containers.some(
        (container) => container.contains(element),
    );
}

/**
 * Resolve generation scope without changing the DOM.
 *
 * ONLY restricts candidate eligibility.
 * EXCLUDE always takes precedence over ONLY.
 *
 * Locator validation remains the responsibility
 * of the scanner and locator strategy.
 */
export function resolveDomScope(
    root: ParentNode,
    scope?: GenerationScope,
): ResolvedDomScope {
    const warnings: string[] = [];

    const only = resolveExpressions(
        root,
        scope?.only,
        'only',
        warnings,
    );

    const excluded = resolveExpressions(
        root,
        scope?.exclude,
        'exclude',
        warnings,
    );

    const hasOnly = scope?.only !== undefined;

    if (hasOnly && only.containers.length === 0) {
        throw new Error(
            `Scope ONLY "${scope?.only}" matched no DOM elements. ` +
            'Generation cannot continue.',
        );
    }

    const onlyContainers = only.containers;
    const excludedContainers = excluded.containers;

    return {
        scope: scope === undefined
            ? undefined
            : { ...scope },
        onlyContainers,
        excludedContainers,
        matches: [
            ...only.matches,
            ...excluded.matches,
        ],
        warnings,

        includes(element: Element): boolean {
            if (
                belongsToContainers(
                    element,
                    excludedContainers,
                )
            ) {
                return false;
            }

            if (!hasOnly) {
                return true;
            }

            return belongsToContainers(
                element,
                onlyContainers,
            );
        },
    };
}
