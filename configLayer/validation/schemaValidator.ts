import { evidenceFields } from '../../reportingLayer/schema/evidence-schema';
import { summarySchema } from '../../reportingLayer/schema/summary-schema';

interface SchemaField {
    readonly field: string;
    readonly label: string;
}

/**
 * Validates duplicate field identifiers and labels within a schema.
 *
 * Comparisons are case-insensitive and ignore surrounding whitespace.
 * Original field identifiers and labels remain unchanged.
 *
 * Duplicate order values and gaps in order values are allowed.
 */
function validateSchemaFields(
    schemaName: string,
    schema: readonly SchemaField[],
): void {
    const fields = new Set<string>();
    const labels = new Set<string>();

    for (const { field, label } of schema) {
        const fieldKey = field.trim().toLowerCase();
        const labelKey = label.trim().toLowerCase();

        if (fields.has(fieldKey)) {
            throw new Error(
                `${schemaName}: Duplicate field identifier "${field}".`,
            );
        }

        if (labels.has(labelKey)) {
            throw new Error(
                `${schemaName}: Duplicate label "${label}".`,
            );
        }

        fields.add(fieldKey);
        labels.add(labelKey);
    }
}

/**
 * Validates Evidence and Summary schemas independently.
 *
 * Used before reporting operations and evidence generation.
 */
export function validateReportingSchemas(): void {
    validateSchemaFields('Evidence schema', evidenceFields);

    validateSchemaFields(
        'Summary schema',
        summarySchema.flatMap<SchemaField>(section => section.fields),
    );
}

/**
 * Validates all registered framework schemas.
 *
 * Must run before report cleanup or test execution.
 * Register additional schema validation functions here.
 */
export function validateAllSchemas(): void {
    validateReportingSchemas();
}
