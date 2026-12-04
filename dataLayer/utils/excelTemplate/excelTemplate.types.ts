export interface ExcelTemplateOptions {
    outputPath: string;
    testCaseIds: string[];
    repeatCounts: Record<string, number>;
    testDataSheet?: string;
}

export interface TemplateField {
    section: string;
    standardFieldName: string;
}
