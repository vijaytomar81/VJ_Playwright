/**
 * Shared semantic naming for radio questions and groups.
 *
 * Naming transformations must never modify accessible names,
 * locator definitions, group identities or radio option values.
 */

export interface RadioGroupNames {
    baseName: string;
    accessorName: string;
    actionName: string;
}

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

const GENERIC_NAMES = new Set([
    'group',
    'radio',
    'radio group',
    'question',
    'field',
    'input',
    'option',
    'options',
    'yes',
    'no',
    'unknown',
    'unnamed',
]);

function words(value: string): string[] {
    return value
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
        .replace(/(\d)([a-zA-Z])/g, '$1 $2')
        .replace(/[^a-zA-Z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.toLowerCase());
}

function capitalize(value: string): string {
    return value[0].toUpperCase() + value.slice(1);
}

function toCamelCase(parts: readonly string[]): string {
    return parts[0] +
        parts.slice(1).map(capitalize).join('');
}

/**
 * Normalize a question for semantic naming only.
 *
 * Remove common conversational prefixes while retaining
 * the actual subject and distinguishing context.
 */
export function normalizeRadioQuestion(
    value: string,
): string {
    return value
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[?*:]+/g, ' ')
        .replace(
            /^please\s+(?:select|choose|specify)\s+/i,
            '',
        )
        .replace(
            /^do you know\s+(?:(?:the|your)\s+)?/i,
            '',
        )
        .replace(
            /^what\s+is\s+(?:(?:the|your)\s+)?/i,
            '',
        )
        .replace(
            /^which\s+(?:(?:of the following)\s+)?/i,
            '',
        )
        .replace(
            /^(?:select|choose|specify)\s+(?:the\s+)?/i,
            '',
        )
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Derive a concise semantic subject from a radio question.
 *
 * Preserve context unless the subject is a clearly
 * identifiable number, identifier or code.
 */
function semanticSubject(value: string): string {
    const question = normalizeRadioQuestion(value);

    const identifierQuestion = question.match(
        /^(.+?\b(?:number|identifier|code))\s+of\s+(?:the|your)\s+.+$/i,
    );

    return identifierQuestion
        ? identifierQuestion[1].trim()
        : question;
}

/**
 * Derive consistent names for a radio group.
 *
 * An undefined result means the label is not sufficiently
 * meaningful to generate a safe semantic name.
 */
export function deriveRadioGroupNames(
    label: string,
): RadioGroupNames | undefined {
    const parts = words(semanticSubject(label));

    if (!parts.length) {
        return undefined;
    }

    const normalized = parts.join(' ');

    if (GENERIC_NAMES.has(normalized)) {
        return undefined;
    }

    const baseName = toCamelCase(parts);

    if (!IDENTIFIER.test(baseName)) {
        return undefined;
    }

    const accessorName = `${baseName}Group`;
    const actionName = `select${capitalize(baseName)}`;

    return {
        baseName,
        accessorName,
        actionName,
    };
}
