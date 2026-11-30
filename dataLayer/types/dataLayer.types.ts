import type {
    BusinessConfiguration,
    Channel,
} from '@framework-config';

/**
 * Data Layer - Core Contracts
 *
 * Implementation ID: IMP-004
 * File Number: 001
 * Version: 1.1.0
 *
 * Product-independent contracts for data processing,
 * validation, channel applicability and JSON generation.
 */

// ============================================================
// JSON DATA TYPES
// ============================================================

export type JsonPrimitive =
    | string
    | number
    | boolean
    | null;

export type JsonValue =
    | JsonPrimitive
    | JsonObject
    | JsonArray;

export interface JsonObject {
    [key: string]: JsonValue;
}

export type JsonArray = JsonValue[];

// ============================================================
// DATA EXECUTION CONTEXT
// ============================================================

/**
 * Reuses the existing framework business configuration.
 *
 * Brand, channel and product definitions remain
 * centrally maintained in the framework configuration.
 */
export type DataExecutionContext =
    BusinessConfiguration;

// ============================================================
// PROCESSING REQUESTS
// ============================================================

export interface WorkbookProcessingRequest
    extends DataExecutionContext {

    /**
     * Optional runtime workbook path override.
     */
    workbookPath?: string;
}

export interface TestCaseRequest
    extends WorkbookProcessingRequest {

    testCaseId: string;
}

// ============================================================
// VALIDATION STAGES
// ============================================================

export type ValidationStage =

    | 'CONFIGURATION'

    | 'DATA_SOURCE'

    | 'FILE_ACCESS'

    | 'EXCEL_READ'

    | 'STRUCTURAL'

    | 'CHANNEL_APPLICABILITY'

    | 'BUSINESS_DATA'

    | 'REPEATABLE_DATA'

    | 'REFERENCE_DATA'

    | 'CHANNEL_MAPPING'

    | 'JSON_GENERATION'

    | 'JSON_SCHEMA';

// ============================================================
// VALIDATION SCOPE
// ============================================================

export type ValidationScope =

    | 'WORKBOOK'

    | 'TEST_CASE'

    | 'CHANNEL';

// ============================================================
// VALIDATION SEVERITY
// ============================================================

export type ValidationSeverity =

    | 'ERROR'

    | 'WARNING';

// ============================================================
// VALIDATION LOCATION
// ============================================================

/**
 * Identifies the precise location of a validation issue
 * within the configured workbook and worksheet.
 */
export interface ValidationLocation {

    workbookPath?: string;

    worksheetName?: string;

    rowNumber?: number;

    columnNumber?: number;

    columnLetter?: string;

    testCaseId?: string;

    section?: string;

    standardFieldName?: string;
}

// ============================================================
// VALIDATION ISSUE
// ============================================================

export interface ValidationIssue {

    code: string;

    message: string;

    stage: ValidationStage;

    scope: ValidationScope;

    severity: ValidationSeverity;

    location?: ValidationLocation;

    context?: DataExecutionContext;
}

// ============================================================
// TEST CASE CHANNEL APPLICABILITY
// ============================================================

/**
 * Identifies how test case channel applicability
 * was determined.
 */
export type ChannelApplicabilityOrigin =

    | 'SOURCE_DEFAULT'

    | 'EXPLICIT_ALL'

    | 'EXPLICIT_CHANNELS';

/**
 * Resolved channel applicability for a test case.
 *
 * The applicable channels must respect the configured
 * data source and existing framework business hierarchy.
 */
export interface TestCaseChannelApplicability {

    readonly origin: ChannelApplicabilityOrigin;

    readonly applicableChannels: readonly Channel[];

    readonly selectedChannel: Channel;

    readonly isApplicable: boolean;
}

// ============================================================
// TEST CASE PROCESSING STATUS
// ============================================================

export type TestCaseStatus =

    | 'VALID'

    | 'FAILED'

    | 'SKIPPED';

// ============================================================
// VALID TEST CASE
// ============================================================

/**
 * Successfully validated test case containing
 * generated JSON data.
 */
export interface ValidTestCase<
    TData extends JsonObject = JsonObject,
> {

    status: 'VALID';

    testCaseId: string;

    context: DataExecutionContext;

    data: TData;

    warnings: readonly ValidationIssue[];

    channelApplicability: TestCaseChannelApplicability;
}

// ============================================================
// FAILED TEST CASE
// ============================================================

/**
 * Test case that could not be successfully processed.
 *
 * Failed test cases do not expose generated JSON data.
 */
export interface FailedTestCase {

    status: 'FAILED';

    testCaseId: string;

    context: DataExecutionContext;

    errors: readonly ValidationIssue[];

    warnings: readonly ValidationIssue[];

    /**
     * Optional because validation may fail before
     * channel applicability can be resolved.
     */
    channelApplicability?: TestCaseChannelApplicability;
}

// ============================================================
// SKIPPED TEST CASE REASONS
// ============================================================

export const TestCaseSkipReasons = {

    CHANNEL_NOT_APPLICABLE:
        'CHANNEL_NOT_APPLICABLE',

} as const;

export type TestCaseSkipReason =
    typeof TestCaseSkipReasons[
    keyof typeof TestCaseSkipReasons
    ];

// ============================================================
// SKIPPED TEST CASE
// ============================================================

/**
 * Test case intentionally excluded from processing
 * because it is not applicable to the selected channel.
 *
 * A skipped test case is not a validation failure.
 */
export interface SkippedTestCase {

    status: 'SKIPPED';

    testCaseId: string;

    context: DataExecutionContext;

    reason: TestCaseSkipReason;

    message: string;

    channelApplicability: TestCaseChannelApplicability;

    warnings: readonly ValidationIssue[];
}

// ============================================================
// UNIFIED TEST CASE RESULT
// ============================================================

export type TestCaseResult<
    TData extends JsonObject = JsonObject,
> =

    | ValidTestCase<TData>

    | FailedTestCase

    | SkippedTestCase;

// ============================================================
// WORKBOOK PROCESSING STATUS
// ============================================================

export type WorkbookProcessingStatus =

    | 'SUCCESS'

    | 'PARTIAL_SUCCESS'

    | 'FAILED'

    | 'NO_APPLICABLE_TEST_CASES';

// ============================================================
// WORKBOOK PROCESSING SUMMARY
// ============================================================

/**
 * Processing statistics for the selected workbook,
 * worksheet and business execution context.
 *
 * After successful structural validation:
 *
 * totalTestCases =
 *     validTestCases +
 *     failedTestCases +
 *     skippedTestCases
 */
export interface WorkbookProcessingSummary {

    totalTestCases: number;

    validTestCases: number;

    failedTestCases: number;

    skippedTestCases: number;

    errorCount: number;

    warningCount: number;

    durationMs: number;
}

// ============================================================
// WORKBOOK PROCESSING RESULT
// ============================================================

/**
 * Complete processing result for the selected
 * workbook and TestData worksheet.
 */
export interface WorkbookProcessingResult<
    TData extends JsonObject = JsonObject,
> {

    status: WorkbookProcessingStatus;

    context: DataExecutionContext;

    sourceId?: string;

    workbookPath?: string;

    testDataWorksheetName?: string;

    referenceDataWorksheetName?: string;

    structureValid: boolean;

    hasTypeColumn: boolean;

    referenceDataEnabled: boolean;

    validTestCases: readonly ValidTestCase<TData>[];

    failedTestCases: readonly FailedTestCase[];

    skippedTestCases: readonly SkippedTestCase[];

    workbookIssues: readonly ValidationIssue[];

    summary: WorkbookProcessingSummary;
}
