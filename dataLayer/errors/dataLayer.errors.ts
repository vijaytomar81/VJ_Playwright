import type {
    DataExecutionContext,
    ValidationIssue,
    ValidationLocation,
    ValidationScope,
    ValidationSeverity,
    ValidationStage,
} from '../types/dataLayer.types';

/**
 * Data Layer - Error Contracts
 *
 * Implementation ID: IMP-005
 * File Number: 002
 * Version: 1.1.0
 *
 * Centralized, meaningful and product-independent
 * error codes and error handling contracts.
 */

// ============================================================
// ERROR CODE REGISTRY
// ============================================================

export const DataLayerErrorCodes = {

    // ========================================================
    // FRAMEWORK AND SCHEMA CONFIGURATION
    // ========================================================

    INVALID_CONFIGURATION:
        'DL_CONFIG_INVALID_CONFIGURATION',

    PRODUCT_SCHEMA_NOT_FOUND:
        'DL_CONFIG_PRODUCT_SCHEMA_NOT_FOUND',

    INVALID_SCHEMA_CONFIGURATION:
        'DL_CONFIG_INVALID_SCHEMA_CONFIGURATION',

    // ========================================================
    // DATA SOURCE CONFIGURATION
    // ========================================================

    DATA_SOURCE_NOT_FOUND:
        'DL_SOURCE_NOT_FOUND',

    AMBIGUOUS_DATA_SOURCE:
        'DL_SOURCE_AMBIGUOUS_CONFIGURATION',

    INVALID_DATA_SOURCE:
        'DL_SOURCE_INVALID_CONFIGURATION',

    DUPLICATE_DATA_SOURCE_ID:
        'DL_SOURCE_DUPLICATE_ID',

    INVALID_WORKSHEET_CONFIGURATION:
        'DL_SOURCE_INVALID_WORKSHEET_CONFIGURATION',

    INVALID_REFERENCE_CHANNEL_CONFIGURATION:
        'DL_SOURCE_INVALID_REFERENCE_CHANNEL_CONFIGURATION',

    // ========================================================
    // FILE ACCESS
    // ========================================================

    WORKBOOK_NOT_FOUND:
        'DL_FILE_WORKBOOK_NOT_FOUND',

    WORKBOOK_NOT_ACCESSIBLE:
        'DL_FILE_WORKBOOK_NOT_ACCESSIBLE',

    INVALID_WORKBOOK_EXTENSION:
        'DL_FILE_INVALID_WORKBOOK_EXTENSION',

    INVALID_BASE_PATH:
        'DL_FILE_INVALID_BASE_PATH',

    INVALID_WORKBOOK_PATH:
        'DL_FILE_INVALID_WORKBOOK_PATH',

    // ========================================================
    // EXCEL WORKBOOK READING
    // ========================================================

    WORKBOOK_READ_FAILED:
        'DL_EXCEL_WORKBOOK_READ_FAILED',

    WORKSHEET_NOT_FOUND:
        'DL_EXCEL_WORKSHEET_NOT_FOUND',

    UNSUPPORTED_CELL_VALUE:
        'DL_EXCEL_UNSUPPORTED_CELL_VALUE',

    // ========================================================
    // STRUCTURAL VALIDATION
    // ========================================================

    INVALID_HEADER:
        'DL_STRUCTURE_INVALID_HEADER',

    MISSING_REQUIRED_HEADER:
        'DL_STRUCTURE_MISSING_REQUIRED_HEADER',

    DUPLICATE_HEADER:
        'DL_STRUCTURE_DUPLICATE_HEADER',

    MISSING_TEST_CASE_ID:
        'DL_STRUCTURE_MISSING_TEST_CASE_ID',

    DUPLICATE_TEST_CASE_ID:
        'DL_STRUCTURE_DUPLICATE_TEST_CASE_ID',

    DUPLICATE_FIELD:
        'DL_STRUCTURE_DUPLICATE_FIELD',

    INVALID_SECTION:
        'DL_STRUCTURE_INVALID_SECTION',

    INVALID_FIELD_NAME:
        'DL_STRUCTURE_INVALID_FIELD_NAME',

    UNSUPPORTED_FIELD_TYPE:
        'DL_STRUCTURE_UNSUPPORTED_FIELD_TYPE',

    UNKNOWN_SCHEMA_FIELD:
        'DL_STRUCTURE_UNKNOWN_SCHEMA_FIELD',

    EMPTY_TEST_DATA:
        'DL_STRUCTURE_EMPTY_TEST_DATA',

    MISSING_SCHEMA_FIELD:
        'DL_STRUCTURE_MISSING_SCHEMA_FIELD',

    // ========================================================
    // CHANNEL APPLICABILITY
    // ========================================================

    INVALID_CHANNEL_APPLICABILITY:
        'DL_CHANNEL_INVALID_APPLICABILITY',

    UNKNOWN_APPLICABLE_CHANNEL:
        'DL_CHANNEL_UNKNOWN_APPLICABLE_CHANNEL',

    DUPLICATE_APPLICABLE_CHANNEL:
        'DL_CHANNEL_DUPLICATE_APPLICABLE_CHANNEL',

    CONFLICTING_CHANNEL_APPLICABILITY:
        'DL_CHANNEL_CONFLICTING_APPLICABILITY',

    CHANNEL_OUTSIDE_SOURCE_SCOPE:
        'DL_CHANNEL_OUTSIDE_SOURCE_SCOPE',

    // ========================================================
    // BUSINESS DATA VALIDATION
    // ========================================================

    REQUIRED_VALUE_MISSING:
        'DL_DATA_REQUIRED_VALUE_MISSING',

    INVALID_DATA_TYPE:
        'DL_DATA_INVALID_DATA_TYPE',

    INVALID_FIELD_VALUE:
        'DL_DATA_INVALID_FIELD_VALUE',

    CONDITIONAL_RULE_FAILED:
        'DL_DATA_CONDITIONAL_RULE_FAILED',

    VALUE_OUT_OF_RANGE:
        'DL_DATA_VALUE_OUT_OF_RANGE',

    TEST_CASE_NOT_FOUND:
        'DL_DATA_TEST_CASE_NOT_FOUND',

    INVALID_NEGATIVE_TEST_CONFIGURATION:
        'DL_DATA_INVALID_NEGATIVE_TEST_CONFIGURATION',

    // ========================================================
    // REPEATABLE DATA VALIDATION
    // ========================================================

    INVALID_REPEATABLE_INDEX:
        'DL_REPEATABLE_INVALID_INDEX',

    INVALID_REPEATABLE_COUNT:
        'DL_REPEATABLE_INVALID_COUNT',

    REPEATABLE_COUNT_MISMATCH:
        'DL_REPEATABLE_COUNT_MISMATCH',

    REPEATABLE_LIMIT_EXCEEDED:
        'DL_REPEATABLE_LIMIT_EXCEEDED',

    INACTIVE_RECORD_HAS_DATA:
        'DL_REPEATABLE_INACTIVE_RECORD_HAS_DATA',

    MISSING_REPEATABLE_RECORD:
        'DL_REPEATABLE_MISSING_RECORD',

    NON_CONTIGUOUS_INDEX:
        'DL_REPEATABLE_NON_CONTIGUOUS_INDEX',

    // ========================================================
    // REFERENCE DATA AND CHANNEL MAPPING
    // ========================================================

    REFERENCE_DATA_REQUIRED:
        'DL_REFERENCE_DATA_REQUIRED',

    INVALID_REFERENCE_HEADER:
        'DL_REFERENCE_INVALID_HEADER',

    DUPLICATE_REFERENCE_KEY:
        'DL_REFERENCE_DUPLICATE_KEY',

    REFERENCE_VALUE_NOT_FOUND:
        'DL_REFERENCE_VALUE_NOT_FOUND',

    CHANNEL_HEADER_NOT_FOUND:
        'DL_REFERENCE_CHANNEL_HEADER_NOT_FOUND',

    CHANNEL_MAPPING_NOT_FOUND:
        'DL_REFERENCE_CHANNEL_MAPPING_NOT_FOUND',

    INVALID_REFERENCE_KEY:
        'DL_REFERENCE_INVALID_KEY',

    // ========================================================
    // JSON GENERATION AND VALIDATION
    // ========================================================

    JSON_GENERATION_FAILED:
        'DL_JSON_GENERATION_FAILED',

    JSON_PATH_CONFLICT:
        'DL_JSON_PATH_CONFLICT',

    JSON_SCHEMA_VALIDATION_FAILED:
        'DL_JSON_SCHEMA_VALIDATION_FAILED',

    // ========================================================
    // UNEXPECTED SYSTEM ERRORS
    // ========================================================

    UNEXPECTED_ERROR:
        'DL_SYSTEM_UNEXPECTED_ERROR',

} as const;

// ============================================================
// ERROR CODE TYPE
// ============================================================

export type DataLayerErrorCode =
    typeof DataLayerErrorCodes[
    keyof typeof DataLayerErrorCodes
    ];

// ============================================================
// VALIDATION ISSUE OPTIONS
// ============================================================

export interface ValidationIssueOptions {

    code: DataLayerErrorCode;

    message: string;

    stage: ValidationStage;

    scope: ValidationScope;

    severity?: ValidationSeverity;

    location?: ValidationLocation;

    context?: DataExecutionContext;
}

// ============================================================
// VALIDATION ISSUE FACTORY
// ============================================================

/**
 * Creates a standardized validation issue.
 *
 * Used for both errors and warnings without
 * necessarily throwing an exception.
 */
export function createValidationIssue(
    options: ValidationIssueOptions,
): ValidationIssue {

    return {
        code: options.code,
        message: options.message,
        stage: options.stage,
        scope: options.scope,
        severity: options.severity ?? 'ERROR',
        location: options.location,
        context: options.context,
    };
}

// ============================================================
// BASE DATA LAYER ERROR
// ============================================================

export class DataLayerError extends Error {

    public readonly issue: ValidationIssue;

    constructor(options: ValidationIssueOptions) {

        super(options.message);

        this.name = new.target.name;

        this.issue = createValidationIssue({
            ...options,
            severity: 'ERROR',
        });

        Error.captureStackTrace?.(
            this,
            new.target,
        );
    }

    public get code(): string {
        return this.issue.code;
    }

    public get stage(): ValidationStage {
        return this.issue.stage;
    }

    public get scope(): ValidationScope {
        return this.issue.scope;
    }

    public toValidationIssue(): ValidationIssue {

        return {
            ...this.issue,
        };
    }

    public toJSON(): ValidationIssue {

        return this.toValidationIssue();
    }
}

// ============================================================
// SCOPED ERROR OPTIONS
// ============================================================

export type ScopedErrorOptions = Omit<
    ValidationIssueOptions,
    'scope' | 'severity'
>;

// ============================================================
// WORKBOOK VALIDATION ERROR
// ============================================================

/**
 * Represents an error that prevents processing
 * of the selected workbook or worksheet.
 */
export class WorkbookValidationError
    extends DataLayerError {

    constructor(options: ScopedErrorOptions) {

        super({
            ...options,
            scope: 'WORKBOOK',
            severity: 'ERROR',
        });
    }
}

// ============================================================
// TEST CASE VALIDATION ERROR
// ============================================================

/**
 * Represents an error affecting an individual
 * test case without invalidating other test cases.
 */
export class TestCaseValidationError
    extends DataLayerError {

    constructor(options: ScopedErrorOptions) {

        super({
            ...options,
            scope: 'TEST_CASE',
            severity: 'ERROR',
        });
    }
}

// ============================================================
// CHANNEL APPLICABILITY ERROR
// ============================================================

/**
 * Represents an invalid channel applicability
 * declaration for an individual test case.
 *
 * A valid but non-applicable test case is skipped
 * and must not throw this error.
 */
export class ChannelApplicabilityError
    extends TestCaseValidationError {

    constructor(
        options: Omit<ScopedErrorOptions, 'stage'>,
    ) {

        super({
            ...options,
            stage: 'CHANNEL_APPLICABILITY',
        });
    }
}

// ============================================================
// CHANNEL MAPPING ERROR
// ============================================================

/**
 * Represents a reference mapping failure for
 * the selected execution channel.
 */
export class ChannelMappingError
    extends DataLayerError {

    constructor(options: ScopedErrorOptions) {

        super({
            ...options,
            scope: 'CHANNEL',
            severity: 'ERROR',
        });
    }
}

// ============================================================
// ERROR NORMALIZATION
// ============================================================

/**
 * Converts known and unexpected exceptions into
 * standardized validation issues.
 *
 * Unexpected exception messages are not exposed
 * automatically because they may contain sensitive
 * business data or internal implementation details.
 */
export function normalizeDataLayerError(
    error: unknown,
    fallback: Omit<
        ValidationIssueOptions,
        'code' | 'message' | 'severity'
    >,
): ValidationIssue {

    if (error instanceof DataLayerError) {

        return error.toValidationIssue();
    }

    return createValidationIssue({

        ...fallback,

        code: DataLayerErrorCodes.UNEXPECTED_ERROR,

        message:
            'An unexpected data layer processing error occurred.',

        severity: 'ERROR',
    });
}

// ============================================================
// VALIDATION ISSUE HELPERS
// ============================================================

export function hasValidationErrors(
    issues: readonly ValidationIssue[],
): boolean {

    return issues.some(
        issue => issue.severity === 'ERROR',
    );
}

export function getValidationErrors(
    issues: readonly ValidationIssue[],
): ValidationIssue[] {

    return issues.filter(
        issue => issue.severity === 'ERROR',
    );
}

export function getValidationWarnings(
    issues: readonly ValidationIssue[],
): ValidationIssue[] {

    return issues.filter(
        issue => issue.severity === 'WARNING',
    );
}
