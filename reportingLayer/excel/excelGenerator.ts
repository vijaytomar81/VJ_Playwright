import ExcelJS from 'exceljs';

import { findMissingReportingFields } from './missingFields';

import {
    styleSummaryLayout,
    styleTitle,
    styleTableHeader,
    styleDataRow,
    styleStatusCell,
    styleSummarySection,
    styleSummaryField,
    styleSummaryResult,
    styleWorksheetTab,
    setColumnWidths,
} from './excelStyles';

interface SchemaField {
    readonly field: string;
    readonly label: string;
    readonly order: number;
    readonly type?: 'text' | 'hyperlink';
    readonly linkText?: string;
}

interface SummarySection {
    readonly section: string;
    readonly order: number;
    readonly fields: readonly SchemaField[];
}

export interface ExcelEvidenceTest {
    readonly testId: string;
    readonly testName: string;
    readonly status: 'passed' | 'failed' | 'notExecuted';
    readonly retry: number;
    readonly annotations: Readonly<Record<string, string>>;
    readonly values: Readonly<Record<string, unknown>>;
}

export interface ExcelGenerationOptions {
    readonly outputFile: string;
    readonly project: string;
    readonly product: string;
    readonly evidenceSchema: readonly SchemaField[];
    readonly summarySchema: readonly SummarySection[];
    readonly summaryData: Readonly<Record<string, unknown>>;
    readonly tests: readonly ExcelEvidenceTest[];
}

const UNKNOWN = '';
const SENSITIVE = /card.?number|card.?no|cvv|cvc|security.?code|password|secret|token|authorization|api.?key|access.?key|private.?key/i;
const EXCEL_CELL_MAX_LENGTH = 32767;
const EXCEL_TRUNCATION_SUFFIX = '\n[Truncated for Excel; see native reports for full details]';

const ordered = (fields: readonly SchemaField[]): SchemaField[] =>
    [...fields].sort((a, b) => a.order - b.order);

/**
 * Limits Excel cell text without splitting Unicode surrogate pairs.
 * The truncation suffix is included within the Excel character limit.
 */
function limitExcelText(value: string): string {
    if (value.length <= EXCEL_CELL_MAX_LENGTH) return value;

    const text = value.slice(0, EXCEL_CELL_MAX_LENGTH - EXCEL_TRUNCATION_SUFFIX.length);

    return text.replace(/[\uD800-\uDBFF]$/, '') + EXCEL_TRUNCATION_SUFFIX;
}

/**
 * Protects text cells and hyperlink display text across all worksheets.
 * Original reporting data and hyperlink destinations remain unchanged.
 */
function protectExcelCellLengths(workbook: ExcelJS.Workbook): void {
    workbook.eachSheet(sheet => {
        sheet.eachRow(row => {
            row.eachCell(cell => {
                const value = cell.value;

                if (typeof value === 'string' && value.length > EXCEL_CELL_MAX_LENGTH) {
                    cell.value = limitExcelText(value);
                } else if (value && typeof value === 'object' && 'hyperlink' in value && value.text.length > EXCEL_CELL_MAX_LENGTH) {
                    cell.value = { ...value, text: limitExcelText(value.text) };
                }
            });
        });
    });
}

function cellValue(value: unknown): ExcelJS.CellValue {
    if (value === null || value === undefined || value === '') {
        return UNKNOWN;
    }

    if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        value instanceof Date
    ) {
        return value;
    }

    try {
        return JSON.stringify(value) ?? String(value);
    } catch {
        return String(value);
    }
}

function formatDuration(value: unknown): string {
    if (typeof value === 'number' && Number.isFinite(value)) {
        const seconds = Math.floor(Math.max(0, value) / 1000);

        return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:` +
            `${String(seconds % 60).padStart(2, '0')}`;
    }

    if (typeof value === 'string') {
        const text = value.trim();

        if (/^\d+:[0-5]\d$/.test(text)) return text;

        const seconds = text.match(/^([\d.]+)\s+seconds?$/i);
        if (seconds) return formatDuration(Number(seconds[1]) * 1000);

        return text || UNKNOWN;
    }

    return UNKNOWN;
}

function formatDate(value: unknown): string {
    if (value === undefined || value === null || value === '') {
        return UNKNOWN;
    }

    const date = value instanceof Date
        ? value
        : new Date(String(value));

    if (Number.isNaN(date.getTime())) return String(value);

    const day = String(date.getDate()).padStart(2, '0');

    const month = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ][date.getMonth()];

    const time = [
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
    ].map(part => String(part).padStart(2, '0')).join(':');

    return `${day}-${month}-${date.getFullYear()} ${time}`;
}

function summaryValue(field: string, value: unknown): ExcelJS.CellValue {
    switch (field) {
        case 'startedAt':
        case 'finishedAt':
            return formatDate(value);

        case 'executionTime':
            return formatDuration(value);

        case 'headless':
            if (value === true || value === 'true') return 'Yes';
            if (value === false || value === 'false') return 'No';
            return cellValue(value ?? UNKNOWN);

        case 'platform':
            return cellValue(
                ({ win32: 'Windows', darwin: 'macOS', linux: 'Linux' } as Record<string, string>)[
                String(value)
                ] ?? value ?? UNKNOWN,
            );

        case 'runId': {
            const id = String(value ?? '');
            return id
                ? (id.startsWith('run-') ? id : `run-${id}`)
                : UNKNOWN;
        }

        default:
            return cellValue(value ?? UNKNOWN);
    }
}

// Evidence values are supplied by the reporter from test annotations.
function detailValue(test: ExcelEvidenceTest, field: string): unknown {
    return test.values[field] ?? UNKNOWN;
}

function createSummary(
    workbook: ExcelJS.Workbook,
    options: ExcelGenerationOptions,
): void {
    const sheet = workbook.addWorksheet('Summary');

    styleSummaryLayout(sheet);

    const product = options.product?.trim();

    sheet.getCell('A1').value =
        `Execution Summary  |  Project: ${options.project}` +
        (product && !['unknown', 'not known'].includes(product.toLowerCase())
            ? `  |  Product: ${product}`
            : '');

    styleTitle(sheet, 1, 2);
    styleWorksheetTab(sheet);

    let row = 3;

    for (const section of [...options.summarySchema].sort(
        (a, b) => a.order - b.order,
    )) {
        sheet.getCell(row, 1).value = section.section;
        styleSummarySection(sheet, row++, 2);

        for (const field of ordered(section.fields)) {
            if (SENSITIVE.test(field.field)) continue;

            sheet.getCell(row, 1).value = field.label;
            sheet.getCell(row, 2).value = summaryValue(
                field.field,
                options.summaryData[field.field],
            );

            styleSummaryField(sheet, row, field.field);
            styleSummaryResult(sheet, row++, field.field);
        }

        row++;
    }
}

function createDetail(
    workbook: ExcelJS.Workbook,
    name: string,
    tests: readonly ExcelEvidenceTest[],
    schema: readonly SchemaField[],
): void {
    const sheet = workbook.addWorksheet(name);
    const fields = ordered(schema).filter(field => !SENSITIVE.test(field.field));

    fields.forEach((field, index) => {
        sheet.getCell(1, index + 1).value = field.label;
    });

    styleTableHeader(sheet, 1, fields.length);

    const statusColumn = fields.findIndex(
        field => field.field === 'status',
    ) + 1;

    tests.forEach((test, index) => {
        const row = index + 2;

        fields.forEach((field, column) => {
            const cell = sheet.getCell(row, column + 1);
            const value = detailValue(test, field.field);

            if (
                field.type === 'hyperlink' &&
                typeof value === 'string' &&
                value.trim()
            ) {
                cell.value = {
                    text: field.linkText ?? value,
                    hyperlink: value.replace(/\\/g, '/'),
                };
            } else {
                cell.value = cellValue(value);
            }
        });

        styleDataRow(sheet, row, fields.length);

        // Addinf Hyperlink style
        fields.forEach((field, column) => {
            if (field.type !== 'hyperlink') return;

            const cell = sheet.getCell(row, column + 1);

            if (
                cell.value &&
                typeof cell.value === 'object' &&
                'hyperlink' in cell.value
            ) {
                cell.font = {
                    ...cell.font,
                    color: { argb: 'FF0563C1' },
                    underline: true,
                };
            }
        });

        if (statusColumn > 0) {
            const cell = sheet.getCell(row, statusColumn);
            styleStatusCell(cell, String(cell.value ?? ''));
        }
    });

    setColumnWidths(sheet);
}

function createMissingFields(
    workbook: ExcelJS.Workbook,
    tests: readonly ExcelEvidenceTest[],
    schema: readonly SchemaField[],
): void {
    const missing = findMissingReportingFields(tests, schema);

    if (!missing.length) return;

    const sheet = workbook.addWorksheet('Missing Reporting Fields');
    const headers = ['Missing Field', 'Field Value', 'Affected Tests', 'Occurrences'];

    headers.forEach((header, index) => {
        sheet.getCell(1, index + 1).value = header;
    });

    styleTableHeader(sheet, 1, headers.length);

    missing.forEach((item, index) => {
        const row = index + 2;

        [
            item.field,
            item.value,
            item.affectedTests.join(', '),
            item.occurrences,
        ].forEach((value, column) => {
            sheet.getCell(row, column + 1).value = value;
        });

        styleDataRow(sheet, row, headers.length);
    });

    setColumnWidths(sheet);
}

export async function generateEvidenceExcel(
    options: ExcelGenerationOptions,
): Promise<string> {
    // The output directory is initialized centrally.
    // This generator only writes the Excel file.

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EvidenceFactory';
    workbook.created = new Date();

    createSummary(workbook, options);

    // Create the All worksheet only when multiple execution statuses exist.
    const distinctStatuses = new Set(options.tests.map(test => test.status));
    const shouldCreateAllSheet = distinctStatuses.size > 1;

    const sheets = [
        { name: 'All', tests: options.tests },
        {
            name: 'Passed',
            tests: options.tests.filter(test => test.status === 'passed'),
        },
        {
            name: 'Failed',
            tests: options.tests.filter(test => test.status === 'failed'),
        },
        {
            name: 'Not Executed',
            tests: options.tests.filter(test => test.status === 'notExecuted'),
        },
    ];

    for (const sheet of sheets) {
        if (sheet.name === 'All' && !shouldCreateAllSheet) {
            continue;
        }

        if (sheet.name !== 'All' && sheet.tests.length === 0) {
            continue;
        }

        createDetail(workbook, sheet.name, sheet.tests, options.evidenceSchema);
    }

    createMissingFields(workbook, options.tests, options.evidenceSchema);

    protectExcelCellLengths(workbook);

    await workbook.xlsx.writeFile(options.outputFile);

    // console.log(`EvidenceFactory: Excel report generated: ${options.outputFile}`);

    return options.outputFile;
}
