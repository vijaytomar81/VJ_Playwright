import type {
    CellValue,
    ProductSchema,
    TestDataRow,
    ValidationIssue,
} from '../types/dataLayer.types';

import type { ExcelSheetData } from '../utils/excelReader';

import { ErrorCodes, createIssue } from '../errors/dataLayer.errors';

import {
    normalize,
    readText,
    buildFieldPatterns,
} from './validation.utils';

export interface TestDataValidationResult {
    testCaseIds: string[];
    rows: TestDataRow[];
    errors: ValidationIssue[];
}

export function validateTestData(
    sheet: ExcelSheetData,
    schema: ProductSchema
): TestDataValidationResult {

    const result: TestDataValidationResult = {
        testCaseIds: [],
        rows: [],
        errors: [],
    };

    const { headers, sheetName } = sheet;

    const expectedHeaders = [
        'Section',
        'StandardFieldName',
    ];

    expectedHeaders.forEach((expected, index) => {

        const actual = readText(headers[index]);

        if (normalize(actual) !== normalize(expected)) {

            result.errors.push(
                createIssue(
                    ErrorCodes.INVALID_HEADER,
                    `${sheetName}: Column ${
                        index + 1
                    } must be '${expected}'.`,
                    {
                        sheetName,
                        rowNumber: 1,
                    }
                )
            );
        }
    });

    const firstTestCaseColumn = 2;

    if (headers.length <= firstTestCaseColumn) {

        result.errors.push(
            createIssue(
                ErrorCodes.NO_TEST_CASES,
                `${sheetName}: No test case columns found.`,
                {
                    sheetName,
                    rowNumber: 1,
                }
            )
        );
    }

    const seenTestCases = new Set<string>();

    for (
        let column = firstTestCaseColumn;
        column < headers.length;
        column++
    ) {

        const testCaseId = readText(headers[column]);

        if (!testCaseId) {

            result.errors.push(
                createIssue(
                    ErrorCodes.INVALID_HEADER,
                    `${sheetName}: Missing or invalid test case ID in column ${
                        column + 1
                    }.`,
                    {
                        sheetName,
                        rowNumber: 1,
                    }
                )
            );

            continue;
        }

        const key = normalize(testCaseId);

        if (
            ['section', 'standardfieldname', 'type']
                .includes(key)
        ) {

            result.errors.push(
                createIssue(
                    ErrorCodes.INVALID_HEADER,
                    `${sheetName}: '${testCaseId}' is a reserved header and cannot be a test case ID.`,
                    {
                        sheetName,
                        rowNumber: 1,
                    }
                )
            );

            continue;
        }

        if (seenTestCases.has(key)) {

            result.errors.push(
                createIssue(
                    ErrorCodes.DUPLICATE_TEST_CASE_ID,
                    `${sheetName}: Duplicate test case ID '${testCaseId}'.`,
                    {
                        sheetName,
                        rowNumber: 1,
                        testCaseId,
                    }
                )
            );

            continue;
        }

        seenTestCases.add(key);
        result.testCaseIds.push(testCaseId);
    }

    if (result.errors.length > 0) {
        return result;
    }

    const fieldPatterns = buildFieldPatterns(schema);

    const seenFields = new Map<string, number>();

    for (const row of sheet.rows) {

        const { values, rowNumber } = row;

        const section = readText(values[0]);

        const standardFieldName = readText(values[1]);

        const details = {
            sheetName,
            rowNumber,
            section,
            standardFieldName,
        };

        const location =
            `${sheetName} row ${rowNumber}`;

        if (!section || !standardFieldName) {

            result.errors.push(
                createIssue(
                    ErrorCodes.INVALID_FIELD_DEFINITION,
                    `${location}: Section and StandardFieldName must contain text.`,
                    details
                )
            );

            continue;
        }

        const qualifiedField =
            `${section}.${standardFieldName}`;

        const fieldKey = normalize(qualifiedField);

        if (
            standardFieldName.includes('.') ||
            !fieldPatterns.some(
                pattern => pattern.test(qualifiedField)
            )
        ) {

            result.errors.push(
                createIssue(
                    ErrorCodes.INVALID_FIELD_DEFINITION,
                    `${location}: Unknown field '${qualifiedField}'.`,
                    details
                )
            );

            continue;
        }

        const firstRow = seenFields.get(fieldKey);

        if (firstRow !== undefined) {

            result.errors.push(
                createIssue(
                    ErrorCodes.DUPLICATE_FIELD,
                    `${location}: Duplicate field '${qualifiedField}'. First defined at row ${firstRow}.`,
                    details
                )
            );

            continue;
        }

        seenFields.set(fieldKey, rowNumber);

        const testCaseValues: Record<string, CellValue> =
            Object.create(null);

        result.testCaseIds.forEach((testCaseId, index) => {

            testCaseValues[testCaseId] =
                values[firstTestCaseColumn + index] ?? null;
        });

        const cellErrors: Record<string, string> =
            Object.create(null);
        
        result.testCaseIds.forEach((testCaseId, index) => {
        
            const column = firstTestCaseColumn + index + 1;
            const message = row.cellErrors?.[column];
        
            if (message !== undefined) {
                cellErrors[testCaseId] = message;
            }
        });
        
        result.rows.push({
            section,
            standardFieldName,
            values: testCaseValues,
            rowNumber,
            ...(Object.keys(cellErrors).length > 0
                ? { cellErrors }
                : {}),
        });
    }

    if (result.errors.length > 0) {
        result.rows = [];
    }

    return result;
}
