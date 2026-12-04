import ExcelJS from 'exceljs';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import type { ProductSchema } from '../../types/dataLayer.types';
import type { ExcelTemplateOptions } from './excelTemplate.types';

import { extractFields } from './excelTemplateFields';
import { formatWorksheet } from './excelTemplateFormatting';

const textIdentifierFields = new Set([
    'accountnumber',
    'sortcode',
    'cardnumber',
    'securitycode',
    'expirymonth',
    'expiryyear',
    'licencenumber',
    'licencepart1',
    'licencepart2',
    'licencepart3',
    'licencepart4',
    'registrationnumber',
    'registernumber',
    'housenumber',
    'postcode',
    'phone',
    'accountid',
    'password',
    'gmailpassword',
]);

export async function generateExcelTemplate(
    schema: ProductSchema,
    options: ExcelTemplateOptions
): Promise<void> {

    const {
        outputPath,
        testCaseIds,
        repeatCounts,
        testDataSheet = 'TestData',
    } = options;

    // Validate template configuration

    if (!outputPath.toLowerCase().endsWith('.xlsx')) {
        throw new Error(
            'Output file must have an .xlsx extension.'
        );
    }

    if (
        testCaseIds.length === 0 ||
        testCaseIds.some(
            id => typeof id !== 'string' || !id.trim()
        )
    ) {
        throw new Error(
            'At least one valid Test Case ID is required.'
        );
    }

    const normalizedIds = testCaseIds.map(
        id => id.trim().toLowerCase()
    );

    if (
        new Set(normalizedIds).size !==
        testCaseIds.length
    ) {
        throw new Error(
            'Duplicate Test Case IDs are not allowed.'
        );
    }

    const reservedHeaders = new Set([
        'section',
        'standardfieldname',
        'type',
    ]);

    for (const id of testCaseIds) {
        if (reservedHeaders.has(id.trim().toLowerCase())) {
            throw new Error(
                `Test Case ID '${id}' is a reserved header.`
            );
        }
    }

    // Extract schema fields

    const fields = extractFields(
        schema,
        repeatCounts
    );

    // Create workbook and TestData worksheet

    const workbook = new ExcelJS.Workbook();

    workbook.creator = 'Automation Data Layer';
    workbook.created = new Date();

    const testData = workbook.addWorksheet(
        testDataSheet
    );

    testData.columns = [
        {
            header: 'Section',
            key: 'section',
            width: 42,
        },
        {
            header: 'StandardFieldName',
            key: 'standardFieldName',
            width: 40,
        },
        ...testCaseIds.map(
            (id, index) => ({
                header: id.trim(),
                key: `testCase${index}`,
                width: 25,
            })
        ),
    ];

    // Populate field definitions

    let previousSection = '';
    let alternateSection = false;

    const firstDataColumn = 3;

    for (const field of fields) {

        if (field.section !== previousSection) {
            alternateSection = !alternateSection;
            previousSection = field.section;
        }

        const row = testData.addRow({
            section: field.section,
            standardFieldName:
                field.standardFieldName,
        });

        row.height = 19;

        // Section and field definition formatting

        for (
            let column = 1;
            column <= 2;
            column++
        ) {
            const cell = row.getCell(column);

            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: {
                    argb: alternateSection
                        ? 'FFE7EFF8'
                        : 'FFF2F2F2',
                },
            };

            cell.alignment = {
                vertical: 'middle',
            };
        }

        // Preserve leading zeros in identifiers

        if (
            textIdentifierFields.has(
                field.standardFieldName.toLowerCase()
            )
        ) {
            for (
                let column = firstDataColumn;
                column <= testData.columnCount;
                column++
            ) {
                row.getCell(column).numFmt = '@';
            }
        }
    }

    formatWorksheet(testData, 2);

    // Create output directory

    const resolvedPath = path.resolve(outputPath);

    await fs.mkdir(
        path.dirname(resolvedPath),
        { recursive: true }
    );

    // Write without overwriting existing files

    const buffer =
        await workbook.xlsx.writeBuffer();

    await fs.writeFile(
        resolvedPath,
        Buffer.from(buffer),
        { flag: 'wx' }
    );

    // Generation summary

    console.log('\n===== EXCEL TEMPLATE GENERATED =====');

    console.log(
        'Output:',
        resolvedPath
    );

    console.log(
        'TestData fields:',
        fields.length
    );

    console.log(
        'Test cases:',
        testCaseIds.length
    );

    console.log(
        'Worksheets:',
        workbook.worksheets.map(
            sheet => sheet.name
        ).join(', ')
    );
}
