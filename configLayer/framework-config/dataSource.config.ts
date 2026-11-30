import { Brands } from './brand.config';

import { Channels } from './channel.config';

import {
    Products,
    ALL_PRODUCTS,
} from './product.config';

import {
    getBrands,
    getChannels,
    getProducts,
} from './config';

import type {
    Channel,
} from './channel.config';

import type {
    Product,
} from './product.config';

import {
    DataSourceStrategy,
    DefaultWorksheetNames,
} from '../../dataLayer/types/dataSource.types';

import type {
    DataSourceConfiguration,
    DataSourceDefinition,
} from '../../dataLayer/types/dataSource.types';

/**
 * Data Layer - Data Source Configuration
 *
 * Implementation ID: IMP-006
 * File Number: 003
 * Version: 1.1.0
 *
 * Supports:
 *
 * 1. Workbook per channel and product.
 * 2. Worksheet per channel within a product workbook.
 * 3. Shared worksheet per product.
 * 4. Hybrid workbook and worksheet configuration.
 */

// ============================================================
// ACTIVE DATA SOURCE STRATEGY
// ============================================================

export const ActiveDataSourceStrategy: DataSourceStrategy =
    DataSourceStrategy.SHARED_WORKSHEET_PER_PRODUCT;

// ============================================================
// WORKBOOK LOCATION CONFIGURATION
// ============================================================

const WorkbookBasePath = './testData';

const WorkbookBasePathEnvironmentVariable =
    'TEST_DATA_BASE_PATH';

// ============================================================
// APPLICABLE PRODUCT CHANNELS
// ============================================================

/**
 * Derives applicable channels from the existing
 * framework business hierarchy.
 *
 * Avoids maintaining a separate product-channel
 * configuration within the data layer.
 */
function getApplicableProductChannels(
    product: Product,
): readonly Channel[] {

    const channels = new Set<Channel>();

    for (const brand of getBrands()) {

        for (const channel of getChannels(brand)) {

            if (getProducts(brand, channel).includes(product)) {

                channels.add(channel);
            }
        }
    }

    return [...channels];
}

// ============================================================
// STRATEGY 1
// WORKBOOK PER CHANNEL AND PRODUCT
// ============================================================

/**
 * Example:
 *
 * Motor/DJ.xlsx
 * Motor/CTM.xlsx
 * Home/DJ.xlsx
 * Home/CTM.xlsx
 *
 * Each workbook contains its own TestData
 * and ReferenceData worksheets.
 */
function createWorkbookPerChannelProductSources():
    DataSourceDefinition[] {

    const sources: DataSourceDefinition[] = [];

    for (const product of ALL_PRODUCTS) {

        const channels =
            getApplicableProductChannels(product);

        for (const channel of channels) {

            sources.push({

                id:
                    `${product}_${channel}_WORKBOOK`
                        .toUpperCase(),

                description:
                    `Dedicated ${product} workbook for ${channel}`,

                selector: {
                    product,
                    channel,
                },

                workbookPath:
                    `${product}/${channel}.xlsx`,

                worksheets: {
                    testData:
                        DefaultWorksheetNames.TEST_DATA,

                    referenceData:
                        DefaultWorksheetNames.REFERENCE_DATA,
                },

                requiredReferenceChannels: [
                    channel,
                ],
            });
        }
    }

    return sources;
}

// ============================================================
// STRATEGY 2
// WORKSHEET PER CHANNEL AND PRODUCT
// ============================================================

/**
 * Example:
 *
 * Motor.xlsx
 *   TestData_DJ
 *   TestData_CTM
 *   TestData_CNF
 *   ReferenceData
 *
 * Home.xlsx
 *   TestData_DJ
 *   TestData_CTM
 *   TestData_CNF
 *   ReferenceData
 *
 * Each product workbook contains channel-specific
 * TestData worksheets and shared ReferenceData.
 */
function createWorksheetPerChannelProductSources():
    DataSourceDefinition[] {

    const sources: DataSourceDefinition[] = [];

    for (const product of ALL_PRODUCTS) {

        const channels =
            getApplicableProductChannels(product);

        for (const channel of channels) {

            sources.push({

                id:
                    `${product}_${channel}_WORKSHEET`
                        .toUpperCase(),

                description:
                    `${product} worksheet for ${channel}`,

                selector: {
                    product,
                    channel,
                },

                workbookPath:
                    `${product}.xlsx`,

                worksheets: {
                    testData:
                        `${DefaultWorksheetNames.TEST_DATA}_${channel}`,

                    referenceData:
                        DefaultWorksheetNames.REFERENCE_DATA,
                },

                requiredReferenceChannels: [
                    ...channels,
                ],
            });
        }
    }

    return sources;
}

// ============================================================
// STRATEGY 3
// SHARED WORKSHEET PER PRODUCT
// ============================================================

/**
 * Example:
 *
 * Motor.xlsx
 *   TestData
 *   ReferenceData
 *
 * Home.xlsx
 *   TestData
 *   ReferenceData
 *
 * All applicable channels share the same
 * TestData and ReferenceData worksheets.
 */
function createSharedWorksheetPerProductSources():
    DataSourceDefinition[] {

    return ALL_PRODUCTS.map(product => ({

        id:
            `${product}_SHARED`
                .toUpperCase(),

        description:
            `Shared ${product} test data workbook`,

        selector: {
            product,
        },

        workbookPath:
            `${product}.xlsx`,

        worksheets: {
            testData:
                DefaultWorksheetNames.TEST_DATA,

            referenceData:
                DefaultWorksheetNames.REFERENCE_DATA,
        },

        requiredReferenceChannels:
            getApplicableProductChannels(product),
    }));
}

// ============================================================
// STRATEGY 4
// HYBRID CONFIGURATION
// ============================================================

/**
 * Demonstrates a combination of:
 *
 * - Shared product workbooks.
 * - Dedicated channel workbooks.
 * - Channel-specific worksheets.
 * - Brand-specific workbook overrides.
 *
 * Customize these definitions according to
 * actual business requirements.
 */
function createHybridSources():
    DataSourceDefinition[] {

    return [

        // ----------------------------------------------------
        // DEFAULT SHARED PRODUCT SOURCES
        // ----------------------------------------------------

        ...createSharedWorksheetPerProductSources(),

        // ----------------------------------------------------
        // MOTOR DJ - DEDICATED WORKBOOK
        // ----------------------------------------------------

        {
            id: 'MOTOR_DJ_DEDICATED',

            description:
                'Dedicated Motor workbook for DJ',

            selector: {
                product: Products.MOTOR,
                channel: Channels.DJ,
            },

            workbookPath:
                'Motor/DJ.xlsx',

            worksheets: {
                testData:
                    DefaultWorksheetNames.TEST_DATA,

                referenceData:
                    DefaultWorksheetNames.REFERENCE_DATA,
            },

            requiredReferenceChannels: [
                Channels.DJ,
            ],
        },

        // ----------------------------------------------------
        // MOTOR CTM - DEDICATED WORKSHEET
        // ----------------------------------------------------

        {
            id: 'MOTOR_CTM_WORKSHEET',

            description:
                'Dedicated CTM worksheet in Motor workbook',

            selector: {
                product: Products.MOTOR,
                channel: Channels.CTM,
            },

            workbookPath:
                'Motor.xlsx',

            worksheets: {
                testData:
                    'TestData_CTM',

                referenceData:
                    DefaultWorksheetNames.REFERENCE_DATA,
            },

            requiredReferenceChannels:
                getApplicableProductChannels(
                    Products.MOTOR,
                ),
        },

        // ----------------------------------------------------
        // MOTOR MSM - DEDICATED REFERENCE DATA
        // ----------------------------------------------------

        {
            id: 'MOTOR_MSM_WORKSHEET',

            description:
                'Dedicated MSM test and reference worksheets',

            selector: {
                product: Products.MOTOR,
                channel: Channels.MSM,
            },

            workbookPath:
                'Motor.xlsx',

            worksheets: {
                testData:
                    'TestData_MSM',

                referenceData:
                    'ReferenceData_MSM',
            },

            requiredReferenceChannels: [
                Channels.MSM,
            ],
        },

        // ----------------------------------------------------
        // AZO MOTOR DJ - BRAND-SPECIFIC OVERRIDE
        // ----------------------------------------------------

        {
            id: 'AZO_MOTOR_DJ_DEDICATED',

            description:
                'Dedicated AZO Motor workbook for DJ',

            selector: {
                brand: Brands.AZO,
                product: Products.MOTOR,
                channel: Channels.DJ,
            },

            workbookPath:
                'AZO/Motor/DJ.xlsx',

            worksheets: {
                testData:
                    DefaultWorksheetNames.TEST_DATA,

                referenceData:
                    DefaultWorksheetNames.REFERENCE_DATA,
            },

            requiredReferenceChannels: [
                Channels.DJ,
            ],
        },
    ];
}

// ============================================================
// DATA SOURCE STRATEGY PRESETS
// ============================================================

/**
 * Configuration factories for each supported strategy.
 *
 * Strategy-specific logic remains within the
 * configuration layer.
 */
export const DataSourcePresets: Readonly<
    Record<
        DataSourceStrategy,
        () => DataSourceDefinition[]
    >
> = {

    [DataSourceStrategy.WORKBOOK_PER_CHANNEL_PRODUCT]:
        createWorkbookPerChannelProductSources,

    [DataSourceStrategy.WORKSHEET_PER_CHANNEL_PRODUCT]:
        createWorksheetPerChannelProductSources,

    [DataSourceStrategy.SHARED_WORKSHEET_PER_PRODUCT]:
        createSharedWorksheetPerProductSources,

    [DataSourceStrategy.HYBRID]:
        createHybridSources,
};

// ============================================================
// DATA SOURCE CONFIGURATION FACTORY
// ============================================================

/**
 * Creates a complete data source configuration
 * for the requested organization strategy.
 */
export function createDataSourceConfig(
    strategy: DataSourceStrategy,
): DataSourceConfiguration {

    return {

        strategy,

        basePath:
            WorkbookBasePath,

        basePathEnvironmentVariable:
            WorkbookBasePathEnvironmentVariable,

        defaultWorksheets: {

            testData:
                DefaultWorksheetNames.TEST_DATA,

            referenceData:
                DefaultWorksheetNames.REFERENCE_DATA,

            dataDictionary:
                DefaultWorksheetNames.DATA_DICTIONARY,

            conventions:
                DefaultWorksheetNames.CONVENTIONS,
        },

        sources:
            DataSourcePresets[strategy](),
    };
}

// ============================================================
// ACTIVE DATA SOURCE CONFIGURATION
// ============================================================

/**
 * Default configuration consumed by the data layer.
 *
 * Change ActiveDataSourceStrategy to switch
 * workbook organization without modifying
 * the generic processing engine.
 */
export const DataSourceConfig: DataSourceConfiguration =
    createDataSourceConfig(
        ActiveDataSourceStrategy,
    );
