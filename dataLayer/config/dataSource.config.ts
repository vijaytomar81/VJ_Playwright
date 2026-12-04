import {
    Brands,
    BrandHierarchy,
    productsFor,
    channelsFor,
    isValidCombination,
} from '../../configLayer/framework-config';

import type {
    Brand,
    Product,
    Channel,
} from '../../configLayer/framework-config';

import type {
    DataContext,
    DataSource,
} from '../types/dataLayer.types';

// ==================================================
// Configuration type derived from framework hierarchy
// ==================================================

type Hierarchy = typeof BrandHierarchy;

type DataSourceConfiguration = {
    [B in keyof Hierarchy]?: {
        [P in keyof Hierarchy[B]]?: {
            [C in Extract<
                Hierarchy[B][P],
                readonly Channel[]
            >[number]]?: DataSource;
        };
    };
};

// ==================================================
// Brand-specific Products
// ==================================================

const AZOProducts = productsFor(Brands.AZO);
const BRIProducts = productsFor(Brands.BRI);
const FERRYProducts = productsFor(Brands.FERRY);

// ==================================================
// Brand and Product-specific Channels
// ==================================================

const AZOMotorChannels = channelsFor(
    Brands.AZO,
    AZOProducts.MOTOR,
);

const AZOHomeChannels = channelsFor(
    Brands.AZO,
    AZOProducts.HOME,
);

const BRIMotorChannels = channelsFor(
    Brands.BRI,
    BRIProducts.MOTOR,
);

const FERRYMotorChannels = channelsFor(
    Brands.FERRY,
    FERRYProducts.MOTOR,
);

// ==================================================
// Excel Data Source Configuration
// ==================================================

export const DataSourceConfig: DataSourceConfiguration = {

    // AZO
    [Brands.AZO]: {

        [AZOProducts.MOTOR]: {

            [AZOMotorChannels.DJ]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOMotorChannels.CNF]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOMotorChannels.CTM]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOMotorChannels.GOCO]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOMotorChannels.MSM]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
            },
        },

        [AZOProducts.HOME]: {

            [AZOHomeChannels.DJ]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOHomeChannels.CNF]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOHomeChannels.CTM]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOHomeChannels.GOCO]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
            },

            [AZOHomeChannels.MSM]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
            },
        },
    },

    // BRI
    [Brands.BRI]: {

        [BRIProducts.MOTOR]: {

            [BRIMotorChannels.DJ]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [BRIMotorChannels.CNF]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [BRIMotorChannels.CTM]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [BRIMotorChannels.GOCO]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [BRIMotorChannels.MSM]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
            },
        },
    },

    // FERRY
    [Brands.FERRY]: {

        [FERRYProducts.MOTOR]: {

            [FERRYMotorChannels.VW]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [FERRYMotorChannels.AUDI]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [FERRYMotorChannels.SKODA]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [FERRYMotorChannels.SEAT]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
            },

            [FERRYMotorChannels.CUPRA]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
            },
        },
    },
};

// ==================================================
// Retrieve Excel Data Source
// ==================================================

export function getDataSource(
    context: DataContext,
): DataSource | undefined {

    const { brand, product, channel } = context;

    if (!isValidCombination(brand, product, channel)) {
        return undefined;
    }

    const config: Partial<
        Record<Brand,
            Partial<Record<Product,
                Partial<Record<Channel, DataSource>>
            >>
        >
    > = DataSourceConfig;

    return config[brand]?.[product]?.[channel];
}
