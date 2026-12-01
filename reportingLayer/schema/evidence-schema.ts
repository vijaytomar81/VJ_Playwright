/**
 * Consumer-owned evidence field configuration.
 *
 * Single source of truth for:
 * - Report field identifiers
 * - Report column labels
 * - Report column order
 *
 * EvidenceFactory must not define report columns.
 *
 * Recommended order ranges:
 * - Common fields:             1-99
 * - Motor fields:           100-199
 * - Home fields:            200-299
 * - Future product fields:  300-899
 * - Metadata fields:        900-999
 */

/**
 * Common evidence fields applicable to all products.
 */
export const commonEvidenceFields = [
    // Execution fields
    { field: 'scenarioId', label: 'Scenario ID', order: 1 },
    { field: 'scenarioName', label: 'Scenario Name', order: 2 },
    { field: 'status', label: 'Status', order: 3 },

    // Business fields
    { field: 'Email', label: 'Email', order: 4 },
    { field: 'InteractionID', label: 'Interaction ID', order: 5 },
    { field: 'AnnualCoverPolicyNumber', label: 'Policy Number', order: 6 },
    { field: 'AnnualCoverStartDate', label: 'Cover Start Date', order: 7 },
    { field: 'NBStartTime', label: 'NB Start Time', order: 8 },
    { field: 'CardNumber', label: 'Card Number', order: 9 },
] as const;

/**
 * Motor-specific evidence fields.
 */
export const motorEvidenceFields = [
    // Business fields
    { field: 'VRN', label: 'VRN', order: 100 },
    { field: 'Bripremium', label: 'Bri Premium', order: 101 },
] as const;

/**
 * Home-specific evidence fields.
 */
export const homeEvidenceFields = [
    // Business fields
] as const;

/**
 * Execution metadata applicable to all products.
 */
export const metadataEvidenceFields = [
    // Execution metadata
    { field: 'retry', label: 'Retry', order: 900 },
    { field: 'workerId', label: 'Worker ID', order: 901 },
    { field: 'startTime', label: 'Start Time', order: 902 },
    { field: 'endTime', label: 'End Time', order: 903 },
    { field: 'duration', label: 'Duration', order: 904 },
    { field: 'error', label: 'Error', order: 905 },
    { field: 'screenshot', label: 'Screenshot', order: 906, type: 'hyperlink', linkText: 'View Screenshot' },

    // Execution environment
    { field: 'executionMode', label: 'Execution Mode', order: 907 },
    { field: 'device', label: 'Device', order: 908 },
    { field: 'browser', label: 'Browser', order: 909 },
    { field: 'browserChannel', label: 'Browser Channel', order: 910 },
    { field: 'browserVersion', label: 'Browser Version', order: 911 },
    { field: 'viewport', label: 'Viewport', order: 912 },
    { field: 'headless', label: 'Headless', order: 913 },
] as const;

/**
 * Combined evidence field configuration.
 *
 * Includes all configured fields regardless of product.
 * Preserves the configured report column order.
 */
export const evidenceFields = [
    ...commonEvidenceFields,
    ...motorEvidenceFields,
    ...homeEvidenceFields,
    ...metadataEvidenceFields,
].sort((a, b) => a.order - b.order) as ReadonlyArray<
    | (typeof commonEvidenceFields)[number]
    | (typeof motorEvidenceFields)[number]
    | (typeof homeEvidenceFields)[number]
    | (typeof metadataEvidenceFields)[number]
>;

/**
 * Union of all configured evidence field names.
 *
 * Automatically derived from evidenceFields.
 */
export type EvidenceField =
    (typeof evidenceFields)[number]['field'];

/**
 * Evidence data type derived from the schema.
 *
 * Allows only configured field identifiers.
 */
export type EvidenceData = Partial<
    Record<EvidenceField, unknown>
>;

/**
 * Runtime field identifiers derived from evidenceFields.
 *
 * Field names are defined only once.
 *
 * Examples:
 * EvidenceData.scenarioId              -> 'scenarioId'
 * EvidenceData.AnnualCoverPolicyNumber  -> 'AnnualCoverPolicyNumber'
 * EvidenceData.duration                -> 'duration'
 * EvidenceData.browser                 -> 'browser'
 */
export const EvidenceData = Object.fromEntries(
    evidenceFields.map(({ field }) => [field, field]),
) as {
        readonly [K in EvidenceField]: K;
    };
