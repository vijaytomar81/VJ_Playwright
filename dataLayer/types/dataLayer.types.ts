import type {
    BusinessConfiguration,
    BrandHierarchy,
    Channel,
} from '@framework-config';

// Execution context

export type DataContext = BusinessConfiguration;

export type DataGenerationContext =
    Omit<DataContext, 'channel'> & {
        channel?: Channel;
    };

export interface DataGenerationOptions {
    outputDirectory?: string;
}

// Data source configuration

export interface DataSource {
    workbookPath: string;
    testDataSheet: string;
    outputDirectory?: string;
}

export interface ConfiguredDataSource extends DataSource {
    outputDirectory: string;
}

type Hierarchy = typeof BrandHierarchy;

export type DataSourceConfiguration = {
    [B in keyof Hierarchy]?: {
        [P in keyof Hierarchy[B]]?: {
            [C in Extract<
                Hierarchy[B][P],
                readonly Channel[]
            >[number]]?: ConfiguredDataSource;
        };
    };
};

// Excel data

export type CellValue = string | number | boolean | null;

export interface TestDataRow {
    section: string;
    standardFieldName: string;
    values: Record<string, CellValue>;
    rowNumber: number;
    cellErrors?: Record<string, string>;
}

// Execution metadata

export interface ExecutionMetadata {
    channel?: Channel[];
    executionFlag?: 'Y' | 'N';
    executionCount?: number;
}

// Product schema

export interface FieldMapping {
    [key: string]: string | FieldMapping;
}

export interface RepeatedGroup {
    section: string;
    countField: string;
    fields: FieldMapping;
    repeatedGroups?: Record<string, RepeatedGroup>;
}

export interface ProductSchema {
    groups: FieldMapping;
    repeatedGroups?: Record<string, RepeatedGroup>;
}

// Generated JSON

export type JsonValue =
    | CellValue
    | JsonObject
    | JsonValue[];

export interface JsonObject {
    [key: string]: JsonValue;
}

export type TestData = Record<string, JsonObject>;

// Validation and processing result

export interface ValidationIssue {
    code: string;
    message: string;
    sheetName?: string;
    rowNumber?: number;
    section?: string;
    standardFieldName?: string;
    testCaseId?: string;
}

export type ChannelTestData =
    Partial<Record<Channel, TestData>>;

export type DataGenerationStatus =
    | 'SUCCESS'
    | 'PARTIAL_SUCCESS'
    | 'FAILED';

export interface DataLayerResult {
    status: DataGenerationStatus;
    data: ChannelTestData;
    errors: ValidationIssue[];
    dataFiles: Partial<Record<Channel, string>>;
    errorFile?: string;
}
