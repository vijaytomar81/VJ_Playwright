import { evidenceFields } from '../schema/evidence-schema';
import { summarySchema } from '../schema/summary-schema';

interface SchemaField {
    readonly field: string;
    readonly label: string;
}

/**
 * Validates field identifiers and labels for duplicate values.
 * Duplicate detection is case-insensitive and ignores surrounding whitespace.
 * Duplicate order values and gaps between order values are allowed.
 */
function validateSchemaFields(
    schemaFile: string,
    fields: readonly SchemaField[],
): string[] {
    const fieldIdentifiers = new Map<string, string>();
    const fieldLabels = new Map<string, string>();
    const errors: string[] = [];

    for (const { field, label } of fields) {
        const normalizedField = field.trim().toLowerCase();
        const normalizedLabel = label.trim().toLowerCase();

        if (fieldIdentifiers.has(normalizedField)) {
            errors.push(
                `${schemaFile}\n   Duplicate field identifier "${field}" conflicts with "${fieldIdentifiers.get(normalizedField)}".`,
            );
        } else {
            fieldIdentifiers.set(normalizedField, field);
        }

        if (fieldLabels.has(normalizedLabel)) {
            errors.push(
                `${schemaFile}\n   Duplicate label "${label}" conflicts with "${fieldLabels.get(normalizedLabel)}".`,
            );
        } else {
            fieldLabels.set(normalizedLabel, label);
        }
    }

    return errors;
}

/**
 * Validates Evidence and Summary schemas independently.
 * Summary fields are validated across all sections.
 * Collects validation errors from both schemas.
 */
function validateReportingSchemas(): string[] {
    return [
        ...validateSchemaFields(
            'reportingLayer/schema/evidence-schema.ts',
            evidenceFields,
        ),
        ...validateSchemaFields(
            'reportingLayer/schema/summary-schema.ts',
            summarySchema.flatMap<SchemaField>(section => section.fields),
        ),
    ];
}

console.log('[SCHEMA VALIDATION] Validating Evidence and Summary schemas...');

const errors = validateReportingSchemas();

if (errors.length > 0) {
    console.error(
        `[SCHEMA VALIDATION] FAILED - ${errors.length} validation error${errors.length === 1 ? '' : 's'} found.\n`,
    );

    errors.forEach((error, index) => {
        console.error(`${index + 1}. ${error}\n`);
    });

    process.exitCode = 1;
} else {
    console.log('[SCHEMA VALIDATION] PASSED');
    console.log('Evidence and Summary schemas validated successfully.');
}
