export interface SchemaField {
    readonly field: string;
    readonly label: string;
    readonly order: number;
    readonly type?: 'text' | 'hyperlink';
    readonly linkText?: string;
}

interface EvidenceRecord {
    readonly values: Readonly<Record<string, unknown>>;
}

export const UNKNOWN = '';

const SENSITIVE = /card.?number|card.?no|cvv|cvc|security.?code|password|secret|token|authorization|api.?key|access.?key|private.?key/i;

export function isSensitiveField(field: string): boolean {
    return SENSITIVE.test(field);
}

export function ordered(
    fields: readonly SchemaField[],
): SchemaField[] {
    return [...fields].sort((a, b) => a.order - b.order);
}

export function detailValue(
    test: EvidenceRecord,
    field: string,
): unknown {
    return test.values[field] ?? UNKNOWN;
}

function hasEvidenceValue(value: unknown): boolean {
    if (value === undefined || value === null) return false;

    return typeof value === 'string'
        ? value.trim() !== ''
        : true;
}

/**
 * Returns non-sensitive fields in schema-defined order.
 */
export function resolveEvidenceFields(
    schema: readonly SchemaField[],
): SchemaField[] {
    return ordered(schema).filter(
        field => !isSensitiveField(field.field),
    );
}

/**
 * Includes fields populated by at least one test in the execution.
 * The original schema remains unchanged.
 */
export function resolveActiveEvidenceSchema(
    tests: readonly EvidenceRecord[],
    schema: readonly SchemaField[],
): SchemaField[] {
    return resolveEvidenceFields(schema).filter(field =>
        tests.some(test =>
            hasEvidenceValue(detailValue(test, field.field)),
        ),
    );
}
