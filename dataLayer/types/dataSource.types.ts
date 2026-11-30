import type {
    Brand,
    Channel,
    Product,
} from '@framework-config';

import type {
    DataExecutionContext,
} from './dataLayer.types';

/**
 * Data Layer - Data Source Contracts
 *
 * File Number: 004
 * Version: 1.1.0
 *
 * Defines workbook organization, source selection,
 * worksheet configuration and path resolution contracts.
 */

// ============================================================
// DATA SOURCE ORGANIZATION STRATEGIES
// ============================================================

export const DataSourceStrategy = {

    WORKBOOK_PER_CHANNEL_PRODUCT:
        'WORKBOOK_PER_CHANNEL_PRODUCT',

    WORKSHEET_PER_CHANNEL_PRODUCT:
        'WORKSHEET_PER_CHANNEL_PRODUCT',

    SHARED_WORKSHEET_PER_PRODUCT:
        'SHARED_WORKSHEET_PER_PRODUCT',

    HYBRID:
        'HYBRID',

} as const;

export type DataSourceStrategy =
    typeof DataSourceStrategy[
    keyof typeof DataSourceStrategy
    ];

// ============================================================
// DEFAULT WORKSHEET NAMES
// ============================================================

export const DefaultWorksheetNames = {

    TEST_DATA: 'TestData',

    REFERENCE_DATA: 'ReferenceData',

    DATA_DICTIONARY: 'DataDictionary',

    CONVENTIONS: 'Conventions',

} as const;

// ============================================================
// WORKSHEET CONFIGURATION
// ============================================================

/**
 * Optional worksheet name overrides.
 *
 * Unspecified worksheet names inherit the configured
 * defaults or the standard worksheet names.
 */
export interface WorksheetConfiguration {

    testData?: string;

    referenceData?: string;

    dataDictionary?: string;

    conventions?: string;
}

/**
 * Fully resolved worksheet names.
 *
 * Resolving a worksheet name does not imply that
 * the worksheet must exist in the workbook.
 *
 * ReferenceData is required only when the selected
 * TestData worksheet contains the Type column.
 *
 * Supporting worksheets remain optional.
 */
export interface ResolvedWorksheetConfiguration {

    readonly testData: string;

    readonly referenceData: string;

    readonly dataDictionary: string;

    readonly conventions: string;
}

// ============================================================
// DATA SOURCE SELECTOR
// ============================================================

/**
 * Identifies the business combinations supported
 * by a configured data source.
 *
 * Product is mandatory.
 * Brand and channel are optional restrictions.
 */
export interface DataSourceSelector {

    product: Product;

    brand?: Brand;

    channel?: Channel;
}

// ============================================================
// DATA SOURCE DEFINITION
// ============================================================

/**
 * Represents one configured workbook and worksheet source.
 *
 * Multiple definitions may reference:
 *
 * - Different workbooks
 * - Different worksheets in the same workbook
 * - The same worksheet in the same workbook
 */
export interface DataSourceDefinition {

    /**
     * Unique configuration identifier.
     */
    id: string;

    /**
     * Human-readable source description.
     */
    description?: string;

    /**
     * Supported business combination.
     */
    selector: DataSourceSelector;

    /**
     * Relative or absolute Excel workbook path.
     */
    workbookPath: string;

    /**
     * Source-specific worksheet name overrides.
     */
    worksheets?: WorksheetConfiguration;

    /**
     * Required ReferenceData channel headers.
     *
     * When omitted, applicable channels are derived
     * from the existing framework configuration.
     */
    requiredReferenceChannels?: readonly Channel[];
}

// ============================================================
// DATA SOURCE CONFIGURATION
// ============================================================

/**
 * Central configuration for all Excel data sources.
 */
export interface DataSourceConfiguration {

    /**
     * Selected workbook organization strategy.
     *
     * Used by the configuration layer to organize
     * source definitions.
     *
     * The generic processing engine does not require
     * strategy-specific processing logic.
     */
    strategy?: DataSourceStrategy;

    /**
     * Default workbook base directory.
     */
    basePath: string;

    /**
     * Environment variable that can override
     * the configured base directory.
     */
    basePathEnvironmentVariable?: string;

    /**
     * Global worksheet name defaults.
     */
    defaultWorksheets?: WorksheetConfiguration;

    /**
     * Registered workbook and worksheet sources.
     */
    sources: readonly DataSourceDefinition[];
}

// ============================================================
// DATA SOURCE MATCH LEVEL
// ============================================================

/**
 * Source selection precedence, from highest to lowest:
 *
 * 1. Brand + Channel + Product
 * 2. Brand + Product
 * 3. Channel + Product
 * 4. Product
 */
export type DataSourceMatchLevel =

    | 'BRAND_CHANNEL_PRODUCT'

    | 'BRAND_PRODUCT'

    | 'CHANNEL_PRODUCT'

    | 'PRODUCT';

// ============================================================
// WORKBOOK PATH ORIGIN
// ============================================================

export type WorkbookPathOrigin =

    | 'RUNTIME_OVERRIDE'

    | 'CONFIGURATION';

// ============================================================
// BASE PATH ORIGIN
// ============================================================

export type BasePathOrigin =

    | 'ENVIRONMENT'

    | 'CONFIGURATION';

// ============================================================
// DATA SOURCE RESOLUTION REQUEST
// ============================================================

/**
 * Runtime request to resolve an Excel data source.
 */
export interface DataSourceResolutionRequest
    extends DataExecutionContext {

    /**
     * Optional runtime workbook path override.
     */
    workbookPath?: string;
}

// ============================================================
// SELECTED DATA SOURCE
// ============================================================

/**
 * Result of configuration-based source selection,
 * before absolute workbook path resolution.
 */
export interface SelectedDataSource {

    context: DataExecutionContext;

    definition: DataSourceDefinition;

    matchLevel: DataSourceMatchLevel;

    workbookPath: string;

    workbookPathOrigin: WorkbookPathOrigin;

    worksheets: ResolvedWorksheetConfiguration;

    applicableChannels: readonly Channel[];

    requiredReferenceChannels: readonly Channel[];
}

// ============================================================
// RESOLVED BASE PATH
// ============================================================

export interface ResolvedBasePath {

    absolutePath: string;

    origin: BasePathOrigin;
}

// ============================================================
// RESOLVED DATA SOURCE
// ============================================================

/**
 * Fully resolved workbook and worksheet source.
 *
 * Consumed by the generic Excel processing engine.
 */
export interface ResolvedDataSource {

    context: DataExecutionContext;

    sourceId: string;

    matchLevel: DataSourceMatchLevel;

    workbookPath: string;

    workbookPathOrigin: WorkbookPathOrigin;

    basePath: ResolvedBasePath;

    worksheets: ResolvedWorksheetConfiguration;

    applicableChannels: readonly Channel[];

    requiredReferenceChannels: readonly Channel[];
}
