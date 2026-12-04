import type {
    CellValue,
    ExecutionMetadata,
    FieldMapping,
    JsonObject,
    JsonValue,
    ProductSchema,
    RepeatedGroup,
    TestDataRow,
} from '../types/dataLayer.types';

import { normalize } from '../validators/validation.utils';

function normalizeValue(
    value: CellValue | undefined
): CellValue {

    if (
        value === null ||
        value === undefined ||
        (typeof value === 'string' && value.trim() === '')
    ) {
        return '';
    }

    return value;
}

export function generateTestCaseJson(
    rows: TestDataRow[],
    testCaseId: string,
    schema: ProductSchema,
    metadata: ExecutionMetadata
): JsonObject {

    const values = new Map<string, CellValue>();

    for (const row of rows) {
        const field =
            `${row.section}.${row.standardFieldName}`;

        values.set(
            normalize(field),
            row.values[testCaseId]
        );
    }

    const metadataValues = new Map<string, JsonValue>();

    if (metadata.channel !== undefined) {
        metadataValues.set(
            'meta.channel',
            [...metadata.channel]
        );
    }

    if (metadata.executionFlag !== undefined) {
        metadataValues.set(
            'meta.executionflag',
            metadata.executionFlag
        );
    }

    if (metadata.executionCount !== undefined) {
        metadataValues.set(
            'meta.executioncount',
            metadata.executionCount
        );
    }

    function readValue(field: string): CellValue {
        return normalizeValue(
            values.get(normalize(field))
        );
    }

    function generateFields(
        fields: FieldMapping,
        prefix = ''
    ): JsonObject {

        const result: JsonObject = Object.create(null);

        for (const [key, mapping] of Object.entries(fields)) {

            if (typeof mapping === 'string') {

                const field = prefix + mapping;
                const normalizedField = normalize(field);

                result[key] = metadataValues.has(normalizedField)
                    ? metadataValues.get(normalizedField)!
                    : readValue(field);

            } else {

                result[key] = generateFields(
                    mapping,
                    prefix
                );
            }
        }

        return result;
    }

    function generateRepeatedGroup(
        group: RepeatedGroup,
        parentPrefix = ''
    ): JsonObject[] {

        const countField =
            parentPrefix + group.countField;

        const rawCount = readValue(countField);

        if (rawCount === '') {
            return [];
        }

        const count =
            typeof rawCount === 'number'
                ? rawCount
                : typeof rawCount === 'string' &&
                    /^\d+$/.test(rawCount.trim())
                    ? Number(rawCount.trim())
                    : NaN;

        if (!Number.isSafeInteger(count) || count < 0) {
            throw new Error(
                `Test case '${testCaseId}': ` +
                `Invalid repeat count for '${countField}'.`
            );
        }

        const records: JsonObject[] = [];

        for (let index = 1; index <= count; index++) {

            const recordPrefix =
                `${parentPrefix}${group.section}[${index}].`;

            const record = generateFields(
                group.fields,
                recordPrefix
            );

            appendRepeatedGroups(
                record,
                group.repeatedGroups ?? {},
                recordPrefix
            );

            records.push(record);
        }

        return records;
    }

    function appendRepeatedGroups(
        target: JsonObject,
        groups: Record<string, RepeatedGroup>,
        prefix = ''
    ): void {

        for (const [key, group] of Object.entries(groups)) {

            if (Object.prototype.hasOwnProperty.call(target, key)) {
                throw new Error(
                    `Test case '${testCaseId}': ` +
                    `Duplicate JSON property '${key}'.`
                );
            }

            target[key] = generateRepeatedGroup(
                group,
                prefix
            );
        }
    }

    const result = generateFields(schema.groups);

    appendRepeatedGroups(
        result,
        schema.repeatedGroups ?? {}
    );

    return result;
}
