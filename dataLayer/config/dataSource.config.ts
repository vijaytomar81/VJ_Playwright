import {
    Brands,
    Products,
    Channels,
} from '../../configLayer/framework-config';

import type {
    DataSourceConfiguration,
} from '../types/dataLayer.types';

// Common error output directory

export const errorOutputDirectory =
    './dataLayer/generatedData/errors';

// Brand-Product-Channel configuration

export const DataSourceConfig: DataSourceConfiguration = {

    // AZO
    [Brands.AZO]: {

        [Products.MOTOR]: {

            [Channels.DJ]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Motor/DJ',
            },

            [Channels.CNF]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Motor/CNF',
            },

            [Channels.CTM]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Motor/CTM',
            },

            [Channels.GOCO]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Motor/GoCo',
            },

            [Channels.MSM]: {
                workbookPath: './testData/OnlineMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Motor/MSM',
            },
        },

        [Products.HOME]: {

            [Channels.DJ]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Home/DJ',
            },

            [Channels.CNF]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Home/CNF',
            },

            [Channels.CTM]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Home/CTM',
            },

            [Channels.GOCO]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Home/GoCo',
            },

            [Channels.MSM]: {
                workbookPath: './testData/OnlineHome.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/AZO/Home/MSM',
            },
        },
    },

    // BRI
    [Brands.BRI]: {

        [Products.MOTOR]: {

            [Channels.DJ]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/BRI/Motor/DJ',
            },

            [Channels.CNF]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/BRI/Motor/CNF',
            },

            [Channels.CTM]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/BRI/Motor/CTM',
            },

            [Channels.GOCO]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/BRI/Motor/GoCo',
            },

            [Channels.MSM]: {
                workbookPath: './testData/BRIMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/BRI/Motor/MSM',
            },
        },
    },

    // FERRY
    [Brands.FERRY]: {

        [Products.MOTOR]: {

            [Channels.VW]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/FERRY/Motor/VW',
            },

            [Channels.AUDI]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/FERRY/Motor/AUDI',
            },

            [Channels.SKODA]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/FERRY/Motor/SKODA',
            },

            [Channels.SEAT]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/FERRY/Motor/SEAT',
            },

            [Channels.CUPRA]: {
                workbookPath: './testData/FerryMotor.xlsx',
                testDataSheet: 'TestData',
                outputDirectory: './dataLayer/generatedData/FERRY/Motor/CUPRA',
            },
        },
    },
};
