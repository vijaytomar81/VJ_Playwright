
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


const SEMANTIC_ALIASES: Readonly<Record<string, readonly string[]>> = {
    header: ['header', 'banner'],
    footer: ['footer', 'contentinfo'],
    main: ['main'],
    navigation: ['navigation', 'nav'],
    nav: ['nav', 'navigation'],
    sidebar: ['sidebar', 'aside', 'complementary'],
    aside: ['aside', 'sidebar', 'complementary'],
};

const CONTAINER_TAGS = new Set([
    'div',
    'section',
    'article',
    'header',
    'footer',
    'main',
    'nav',
    'aside',
    'form',
    'fieldset',
    'dialog',
    'details',
    'address',
    'ul',
    'ol',
    'li',
    'table',
    'tbody',
    'tr',
    'td',
    'dl',
    'dd',
    'span',
]);

const CONTAINER_ROLES = new Set([
    'banner',
    'contentinfo',
    'main',
    'navigation',
    'complementary',
    'region',
    'group',
    'radiogroup',
    'form',
    'dialog',
    'alertdialog',
    'article',
    'search',
    'tabpanel',
    'list',
    'listitem',
    'table',
    'rowgroup',
    'row',
    'cell',
]);

const INTERACTIVE_CONTAINER_SELECTOR = [
    'button',
    'a[href]',
    'input',
    'textarea',
    'select',
    'option',
    'label',
    'summary',
    '[role~="button" i]',
    '[role~="link" i]',
    '[role~="checkbox" i]',
    '[role~="radio" i]',
    '[role~="combobox" i]',
    '[role~="textbox" i]',
    '[role~="switch" i]',
    '[role~="menuitem" i]',
    '[role~="option" i]',
    '[role~="tab" i]',
    '[role~="slider" i]',
    '[role~="spinbutton" i]',
    '[role~="searchbox" i]',
    '[contenteditable]:not([contenteditable="false" i])',
].join(', ');

function getSemanticAliases(keyword: string): readonly string[] {
    const normalized = normalizeScopeWords(keyword);

    return Object.prototype.hasOwnProperty.call(
        SEMANTIC_ALIASES,
        normalized,
    )
        ? SEMANTIC_ALIASES[normalized]
        : [normalized];
}

/**
 * Intelligent keyword matching targets DOM containers,
 * not individual interactive controls.
 */
export function isScopeContainer(element: Element): boolean {
    if (element.matches(INTERACTIVE_CONTAINER_SELECTOR)) {
        return false;
    }

    const tag = element.tagName.toLowerCase();

    if (CONTAINER_TAGS.has(tag)) {
        return true;
    }

    const roles = (element.getAttribute('role') ?? '')
        .trim()
        .toLowerCase()
        .split(/\s+/);

    return roles.some((role) => CONTAINER_ROLES.has(role));
}

function getReferencedLabel(element: Element): string {
    const references = (element.getAttribute('aria-labelledby') ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return references
        .map((id) =>
            element.ownerDocument.getElementById(id)?.textContent ?? '',
        )
        .join(' ')
        .trim();
}

function getContainerIdentifiers(element: Element): string[] {
    return [
        element.tagName.toLowerCase(),
        element.getAttribute('id') ?? '',
        ...Array.from(element.classList),
        element.getAttribute('role') ?? '',
        element.getAttribute('aria-label') ?? '',
        getReferencedLabel(element),
    ].filter(Boolean);
}

/**
 * Match a keyword against structural and semantic
 * identifiers of an eligible DOM container.
 */
export function matchesScopeContainer(
    element: Element,
    keyword: string,
): boolean {
    if (!isScopeContainer(element)) {
        return false;
    }

    const aliases = getSemanticAliases(keyword);
    const identifiers = getContainerIdentifiers(element);

    return aliases.some((alias) =>
        identifiers.some((identifier) =>
            matchesScopeKeyword(identifier, alias),
        ),
    );
}

/**
 * Resolve matching keyword containers without modifying
 * the DOM or introducing duplicate element references.
 */
export function findKeywordContainers(
    root: ParentNode,
    keyword: string,
): Element[] {
    return Array.from(root.querySelectorAll('*')).filter(
        (element) => matchesScopeContainer(element, keyword),
    );
}

/**
 * Resolve an explicit CSS selector using native DOM
 * selector semantics. Invalid selectors must fail
 * rather than silently produce an empty scope.
 */
export function findSelectorContainers(
    root: ParentNode,
    selector: string,
): Element[] {
    let elements: Element[];

    try {
        elements = Array.from(root.querySelectorAll(selector));
    } catch (error) {
        const reason = error instanceof Error
            ? error.message
            : String(error);

        throw new Error(
            `Invalid CSS scope selector "${selector}": ${reason}`,
        );
    }

    if (elements.some((element) => !isScopeContainer(element))) {
        throw new Error(
            `Scope selector "${selector}" matches non-container elements. ` +
            'ONLY / EXCLUDE require structural containers.',
        );
    }

    return elements;
}

/**
 * Resolve a parsed scope expression using intelligent
 * keyword matching or explicit CSS selector matching.
 */
export function resolveScopeExpression(
    root: ParentNode,
    expression: ScopeExpression,
): Element[] {
    return expression.kind === 'keyword'
        ? findKeywordContainers(root, expression.value)
        : findSelectorContainers(root, expression.value);
}
