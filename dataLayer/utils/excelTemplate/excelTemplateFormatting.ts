import type ExcelJS from 'exceljs';

export function formatWorksheet(
    worksheet: ExcelJS.Worksheet,
    frozenColumns: number
): void {

    worksheet.views = [
        {
            state: 'frozen',
            xSplit: frozenColumns,
            ySplit: 1,
        },
    ];

    worksheet.autoFilter = {
        from: {
            row: 1,
            column: 1,
        },
        to: {
            row: worksheet.rowCount,
            column: worksheet.columnCount,
        },
    };

    const header = worksheet.getRow(1);

    header.height = 26;

    header.eachCell(cell => {

        cell.font = {
            bold: true,
            color: {
                argb: 'FFFFFFFF',
            },
        };

        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: {
                argb: 'FF1F4E78',
            },
        };

        cell.alignment = {
            vertical: 'middle',
            horizontal: 'center',
        };
    });
}
