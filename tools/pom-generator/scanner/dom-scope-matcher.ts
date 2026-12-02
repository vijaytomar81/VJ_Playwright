
export type ScopeExpressionKind = 'keyword' | 'selector';

export interface ScopeExpression {
    raw: string;
    kind: ScopeExpressionKind;
    value: string;
}

/**
 * Normalize DOM identifiers into comparable words.
 * Supports camelCase, PascalCase, kebab-case,
 * snake_case and case-insensitive matching.
 */
export function normalizeScopeWords(value: string): string {
    return value
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/[^a-zA-Z0-9]+/g, ' ')
        .trim()
        .toLowerCase();
}

/**
 * Match complete words or consecutive word sequences.
 * Prevents "footer" from matching "footerless".
 */
export function matchesScopeKeyword(
    candidate: string,
    keyword: string,
): boolean {
    const normalizedCandidate = normalizeScopeWords(candidate);
    const normalizedKeyword = normalizeScopeWords(keyword);

    if (!normalizedCandidate || !normalizedKeyword) {
        return false;
    }

    return ` ${normalizedCandidate} `.includes(
        ` ${normalizedKeyword} `,
    );
}

function isKeyword(value: string): boolean {
    return /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(value);
}

/**
 * Split comma-separated scope expressions without
 * splitting commas inside CSS attributes, functions,
 * quoted strings or escaped sequences.
 */
function splitScopeExpressions(input: string): string[] {
    const expressions: string[] = [];
    const stack: string[] = [];

    let current = '';
    let quote: string | undefined;
    let escaped = false;

    const appendExpression = (): void => {
        const expression = current.trim();

        if (!expression) {
            throw new Error(
                `Invalid scope expression "${input}": empty entry.`,
            );
        }

        expressions.push(expression);
        current = '';
    };

    for (const character of input) {
        if (escaped) {
            current += character;
            escaped = false;
            continue;
        }

        if (character === '\\') {
            current += character;
            escaped = true;
            continue;
        }

        if (quote) {
            current += character;

            if (character === quote) {
                quote = undefined;
            }

            continue;
        }

        if (character === '"' || character === "'") {
            quote = character;
            current += character;
            continue;
        }

        if (character === '[' || character === '(') {
            stack.push(character);
            current += character;
            continue;
        }

        if (character === ']' || character === ')') {
            const expected = character === ']' ? '[' : '(';

            if (stack.pop() !== expected) {
                throw new Error(
                    `Invalid scope expression "${input}": ` +
                    'unbalanced CSS delimiters.',
                );
            }

            current += character;
            continue;
        }

        if (character === ',' && stack.length === 0) {
            appendExpression();
            continue;
        }

        current += character;
    }

    if (quote || escaped || stack.length > 0) {
        throw new Error(
            `Invalid scope expression "${input}": ` +
            'unterminated quote, escape or CSS delimiter.',
        );
    }

    appendExpression();

    return expressions;
}

/**
 * Parse a scope expression into intelligent keywords
 * and explicit CSS selectors.
 *
 * CSS selectors retain their original case and syntax.
 * Keywords are normalized for case-insensitive matching.
 */
export function parseScopeExpressions(
    input: string,
): ScopeExpression[] {
    if (!input.trim()) {
        throw new Error('Scope expression must not be empty.');
    }

    return splitScopeExpressions(input).map(
        (raw): ScopeExpression => {
            if (isKeyword(raw)) {
                return {
                    raw,
                    kind: 'keyword',
                    value: normalizeScopeWords(raw),
                };
            }

            return {
                raw,
                kind: 'selector',
                value: raw,
            };
        },
    );
}
