import ExcelJS from 'exceljs';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import type {
    CellValue,
    DataSource,
    ValidationIssue,
} from '../types/dataLayer.types';

import {
    ErrorCodes,
    createIssue,
} from '../errors/dataLayer.errors';

export interface ExcelRow {
    rowNumber: number;
    values: CellValue[];
    cellErrors?: Record<number, string>;
}

export interface ExcelSheetData {
    sheetName: string;
    headers: CellValue[];
    rows: ExcelRow[];
}

export interface ExcelWorkbookData {
    workbookPath: string;
    testData?: ExcelSheetData;
    errors: ValidationIssue[];
}

function readCellValue(
    value: unknown
): CellValue {

    if (value === null || value === undefined) {
        return null;
    }

    if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
    ) {
        return value;
    }

    if (value instanceof Date) {
        return value.toISOString();
    }

    if (typeof value !== 'object') {
        throw new Error(
            'Unsupported Excel cell value.'
        );
    }

    if ('formula' in value || 'sharedFormula' in value) {

        if (
            !('result' in value) ||
            value.result === undefined
        ) {
            throw new Error(
                'Formula has no cached result.'
            );
        }

        return readCellValue(value.result);
    }

    if (
        'richText' in value &&
        Array.isArray(value.richText)
    ) {
        return value.richText
            .map(item => item.text)
            .join('');
    }

    if (
        'hyperlink' in value &&
        'text' in value &&
        typeof value.text === 'string'
    ) {
        return value.text;
    }

    if ('error' in value) {
        throw new Error(
            `Excel cell contains an error: ${String(value.error)}`
        );
    }

    throw new Error(
        'Unsupported Excel cell value.'
    );
}

function readRow(
    row: ExcelJS.Row,
    columnCount: number,
    firstTestCaseColumn?: number
): ExcelRow {

    const values: CellValue[] = [];
    const cellErrors: Record<number, string> = {};

    for (let column = 1; column <= columnCount; column++) {

        const cell = row.getCell(column);

        try {
            const value = cell.type === ExcelJS.ValueType.Formula
                ? { formula: cell.formula, result: cell.result }
                : cell.value;

            values.push(readCellValue(value));
        } catch (error) {

            const reason = error instanceof Error
                ? error.message
                : String(error);

            const message = `Cell ${cell.address}: ${reason}`;

            if (
                firstTestCaseColumn === undefined ||
                column < firstTestCaseColumn
            ) {
                throw new Error(message);
            }

            values.push(null);
            cellErrors[column] = message;
        }
    }

    const result: ExcelRow = {
        rowNumber: row.number,
        values,
    };

    if (Object.keys(cellErrors).length > 0) {
        result.cellErrors = cellErrors;
    }

    return result;
}

function readWorksheet(
    worksheet: ExcelJS.Worksheet
): ExcelSheetData {

    const columnCount = worksheet.columnCount;

    // Headers always use strict reading.
    const headers = readRow(
        worksheet.getRow(1),
        columnCount
    ).values;

    const firstTestCaseColumn = 3;

    const rows: ExcelRow[] = [];

    worksheet.eachRow((row, rowNumber) => {

        if (rowNumber === 1) {
            return;
        }

        const result = readRow(
            row,
            columnCount,
            firstTestCaseColumn
        );

        const isEmpty = result.values.every(value =>
            value === null ||
            (typeof value === 'string' && value.trim() === '')
        );

        // Never discard rows containing cell errors.
        if (isEmpty && !result.cellErrors) {
            return;
        }

        rows.push(result);
    });

    return {
        sheetName: worksheet.name,
        headers,
        rows,
    };
}

export async function readExcelWorkbook(
    source: DataSource
): Promise<ExcelWorkbookData> {

    const workbookPath = path.resolve(
        source.workbookPath
    );

    const result: ExcelWorkbookData = {
        workbookPath,
        errors: [],
    };

    try {
        await fs.access(workbookPath);
    } catch (error) {

        const fileError =
            error as NodeJS.ErrnoException;

        result.errors.push(
            createIssue(
                fileError.code === 'ENOENT'
                    ? ErrorCodes.WORKBOOK_NOT_FOUND
                    : ErrorCodes.WORKBOOK_READ_FAILED,
                `Unable to access workbook: ${workbookPath}`
            )
        );

        return result;
    }

    const workbook = new ExcelJS.Workbook();

    try {
        await workbook.xlsx.readFile(workbookPath);
    } catch {

        result.errors.push(
            createIssue(
                ErrorCodes.WORKBOOK_READ_FAILED,
                `Unable to read workbook: ${workbookPath}`
            )
        );

        return result;
    }

    const testDataWorksheet = workbook.getWorksheet(
        source.testDataSheet
    );

    if (!testDataWorksheet) {

        result.errors.push(
            createIssue(
                ErrorCodes.WORKSHEET_NOT_FOUND,
                `Worksheet not found: ${source.testDataSheet}`,
                {
                    sheetName: source.testDataSheet,
                }
            )
        );

        return result;
    }

    try {

        result.testData = readWorksheet(
            testDataWorksheet
        );

    } catch (error) {

        result.errors.push(
            createIssue(
                ErrorCodes.WORKBOOK_READ_FAILED,
                error instanceof Error
                    ? error.message
                    : String(error),
                {
                    sheetName: source.testDataSheet,
                }
            )
        );

        return result;
    }

    return result;
}
