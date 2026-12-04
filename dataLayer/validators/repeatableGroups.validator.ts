import type {
    CellValue,
    FieldMapping,
    ProductSchema,
    RepeatedGroup,
    TestDataRow,
    ValidationIssue,
} from '../types/dataLayer.types';

import {
    ErrorCodes,
    createIssue,
    type ErrorCode,
} from '../errors/dataLayer.errors';

import {
    normalize,
    escapePattern,
} from './validation.utils';

export interface RepeatableGroupsValidationResult {
    activeRows: TestDataRow[];
    errors: ValidationIssue[];
}

// Zero and false are populated values.

function isPopulated(value: CellValue | undefined): boolean {

    return value !== null &&
        value !== undefined &&
        !(typeof value === 'string' && value.trim() === '');
}

// Accept non-negative safe integers and integer strings.

function parseCount(value: CellValue | undefined): number | undefined {

    let count: number;

    if (typeof value === 'number') {
        count = value;
    } else if (
        typeof value === 'string' &&
        /^\d+$/.test(value.trim())
    ) {
        count = Number(value.trim());
    } else {
        return undefined;
    }

    return Number.isSafeInteger(count) && count >= 0
        ? count
        : undefined;
}

// Extract schema field mappings without JSON property names.

function extractFieldNames(fields: FieldMapping): string[] {

    const names: string[] = [];

    for (const value of Object.values(fields)) {

        if (typeof value === 'string') {
            names.push(value);
        } else {
            names.push(...extractFieldNames(value));
        }
    }

    return names;
}

function qualifiedName(row: TestDataRow): string {

    return `${row.section}.${row.standardFieldName}`;
}

export function validateRepeatableGroups(
    rows: TestDataRow[],
    testCaseId: string,
    schema: ProductSchema,
    sheetName = 'TestData'
): RepeatableGroupsValidationResult {

    const result: RepeatableGroupsValidationResult = {
        activeRows: [],
        errors: [],
    };

    const rowMap = new Map<string, TestDataRow>();

    const ignoredRows = new Set<TestDataRow>();

    for (const row of rows) {
        rowMap.set(normalize(qualifiedName(row)), row);
    }

    function addError(
        code: ErrorCode,
        field: string,
        message: string,
        row?: TestDataRow
    ): void {

        const separator = field.lastIndexOf('.');

        const section = separator >= 0
            ? field.slice(0, separator)
            : field;

        const standardFieldName = separator >= 0
            ? field.slice(separator + 1)
            : undefined;

        const location = row
            ? `${sheetName} row ${row.rowNumber}`
            : sheetName;

        result.errors.push(
            createIssue(
                code,
                `${location}, ${testCaseId}: ${message}`,
                {
                    sheetName,
                    testCaseId,
                    rowNumber: row?.rowNumber,
                    section: row?.section ?? section,
                    standardFieldName:
                        row?.standardFieldName ?? standardFieldName,
                }
            )
        );
    }

    function validateGroup(
        group: RepeatedGroup,
        parentPrefix = ''
    ): void {

        const countField = parentPrefix + group.countField;

        const groupSection = parentPrefix + group.section;

        const countRow = rowMap.get(normalize(countField));

        const countValue = countRow?.values[testCaseId];
        const countError = countRow?.cellErrors?.[testCaseId];
        if (countError !== undefined) {
            addError(ErrorCodes.INVALID_TEST_CASE_CELL,
                countField, countError, countRow);
            return;
        }

        const recordPattern = new RegExp(
            `^${escapePattern(groupSection)}\\[([1-9][0-9]*)\\]\\.`,
            'i'
        );

        // Collect available record indices and their rows.

        const records = new Map<number, TestDataRow[]>();

        for (const row of rows) {

            const match = recordPattern.exec(
                qualifiedName(row)
            );

            if (!match) {
                continue;
            }

            const index = Number(match[1]);

            const recordRows = records.get(index) ?? [];

            recordRows.push(row);

            records.set(index, recordRows);
        }

        let count = 0;

        if (!isPopulated(countValue)) {

            // Missing count is allowed only when all records
            // belonging to this group are empty.

            let populatedRow: TestDataRow | undefined;

            for (const recordRows of records.values()) {

                populatedRow = recordRows.find(
                    row => isPopulated(row.values[testCaseId]) ||
                        row.cellErrors?.[testCaseId] !== undefined
                );

                if (populatedRow) {
                    break;
                }
            }

            if (populatedRow) {

                addError(
                    ErrorCodes.INVALID_REPEAT_COUNT,
                    countField,
                    `Count field '${countField}' is missing or empty, ` +
                    `but '${qualifiedName(populatedRow)}' contains data.`,
                    countRow
                );

                return;
            }

        } else {

            const parsedCount = parseCount(countValue);

            if (parsedCount === undefined) {

                addError(
                    ErrorCodes.INVALID_REPEAT_COUNT,
                    countField,
                    `Count field '${countField}' must contain ` +
                    `a non-negative safe integer.`,
                    countRow
                );

                return;
            }

            count = parsedCount;
        }

        // Ignore every record beyond the declared count,
        // including its nested records.

        for (const [index, recordRows] of records) {

            if (index > count) {

                for (const row of recordRows) {
                    ignoredRows.add(row);
                }
            }
        }

        if (count === 0) {
            return;
        }

        // Check contiguous indices without iterating through
        // a potentially enormous declared count.

        const activeIndices = [...records.keys()]
            .filter(index => index <= count)
            .sort((first, second) => first - second);

        let expectedIndex = 1;

        for (const index of activeIndices) {

            if (index !== expectedIndex) {
                break;
            }

            expectedIndex++;
        }

        if (expectedIndex <= count) {

            const missingRecord =
                `${groupSection}[${expectedIndex}]`;

            addError(
                ErrorCodes.MISSING_REPEAT_RECORD,
                missingRecord,
                `Required record '${missingRecord}' is missing. ` +
                `Declared count: ${count}.`
            );

            return;
        }

        const requiredFields = extractFieldNames(
            group.fields
        );

        // Validate every field of every active record.

        for (const index of activeIndices) {

            const recordPrefix =
                `${groupSection}[${index}].`;

            for (const fieldName of requiredFields) {

                const field = recordPrefix + fieldName;

                const fieldRow = rowMap.get(
                    normalize(field)
                );

                if (!fieldRow) {

                    addError(
                        ErrorCodes.MISSING_REPEAT_RECORD,
                        field,
                        `Required field row '${field}' is missing.`
                    );

                    continue;
                }

                const cellError = fieldRow.cellErrors?.[testCaseId];
                if (cellError !== undefined) {
                    addError(ErrorCodes.INVALID_TEST_CASE_CELL,
                        field, cellError, fieldRow);
                    continue;
                }
                if (!isPopulated(fieldRow.values[testCaseId])) {

                    addError(
                        ErrorCodes.MISSING_REPEAT_RECORD,
                        field,
                        `Required field '${field}' is empty.`,
                        fieldRow
                    );
                }
            }

            // Nested groups use the current record prefix.

            for (const nestedGroup of Object.values(
                group.repeatedGroups ?? {}
            )) {

                validateGroup(
                    nestedGroup,
                    recordPrefix
                );
            }
        }
    }

    // Validate all top-level repeated groups.

    for (const group of Object.values(
        schema.repeatedGroups ?? {}
    )) {

        validateGroup(group);
    }

    // Failed cases must not proceed to downstream processing.

    if (result.errors.length === 0) {

        const activeRows = rows.filter(row => !ignoredRows.has(row));
        for (const row of activeRows) {
            const cellError = row.cellErrors?.[testCaseId];
            if (cellError !== undefined) {
                addError(ErrorCodes.INVALID_TEST_CASE_CELL,
                    qualifiedName(row), cellError, row);
            }
        }
        if (result.errors.length === 0) {
            result.activeRows = activeRows;
        }
    }

    return result;
}
