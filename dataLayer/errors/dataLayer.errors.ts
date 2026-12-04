import type { ValidationIssue } from '../types/dataLayer.types';

export const ErrorCodes = {
    // Configuration
    INVALID_CONFIGURATION: 'INVALID_CONFIGURATION',
    DATA_SOURCE_NOT_FOUND: 'DATA_SOURCE_NOT_FOUND',
    PRODUCT_SCHEMA_NOT_FOUND: 'PRODUCT_SCHEMA_NOT_FOUND',

    // Excel
    WORKBOOK_NOT_FOUND: 'WORKBOOK_NOT_FOUND',
    WORKBOOK_READ_FAILED: 'WORKBOOK_READ_FAILED',
    WORKSHEET_NOT_FOUND: 'WORKSHEET_NOT_FOUND',
    INVALID_TEST_CASE_CELL: 'INVALID_TEST_CASE_CELL',

    // TestData structure
    INVALID_HEADER: 'INVALID_HEADER',
    NO_TEST_CASES: 'NO_TEST_CASES',
    DUPLICATE_TEST_CASE_ID: 'DUPLICATE_TEST_CASE_ID',
    INVALID_FIELD_DEFINITION: 'INVALID_FIELD_DEFINITION',
    DUPLICATE_FIELD: 'DUPLICATE_FIELD',

    // Execution metadata
    INVALID_CHANNEL: 'INVALID_CHANNEL',
    INVALID_EXECUTION_FLAG: 'INVALID_EXECUTION_FLAG',
    INVALID_EXECUTION_COUNT: 'INVALID_EXECUTION_COUNT',

    // Repeatable groups
    INVALID_REPEAT_COUNT: 'INVALID_REPEAT_COUNT',
    MISSING_REPEAT_RECORD: 'MISSING_REPEAT_RECORD',
    UNEXPECTED_REPEAT_RECORD: 'UNEXPECTED_REPEAT_RECORD',

    // JSON generation
    JSON_GENERATION_FAILED: 'JSON_GENERATION_FAILED',
    TEST_CASE_NOT_FOUND: 'TEST_CASE_NOT_FOUND',
} as const;

export type ErrorCode =
    typeof ErrorCodes[keyof typeof ErrorCodes];

export function createIssue(
    code: ErrorCode,
    message: string,
    details: Omit<ValidationIssue, 'code' | 'message'> = {},
): ValidationIssue {
    return {
        ...details,
        code,
        message,
    };
}
