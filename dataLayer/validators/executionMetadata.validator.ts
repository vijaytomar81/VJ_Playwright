import {
    getChannels,
    type Channel,
} from '../../configLayer/framework-config';

import type {
    CellValue,
    DataContext,
    ExecutionMetadata,
    FieldMapping,
    ProductSchema,
    TestDataRow,
    ValidationIssue,
} from '../types/dataLayer.types';

import {
    ErrorCodes,
    createIssue,
    type ErrorCode,
} from '../errors/dataLayer.errors';

import { normalize } from './validation.utils';

export interface ExecutionMetadataValidationResult {
    metadata: Record<string, ExecutionMetadata>;
    errors: ValidationIssue[];
}

function isBlank(
    value: CellValue | undefined,
): boolean {
    return value === null ||
        value === undefined ||
        (
            typeof value === 'string' &&
            value.trim() === ''
        );
}

function hasSchemaField(
    fields: FieldMapping,
    fieldName: string,
): boolean {
    return Object.values(fields).some(value =>
        typeof value === 'string'
            ? normalize(value) === normalize(fieldName)
            : hasSchemaField(value, fieldName)
    );
}

function findMetadataRow(
    rows: TestDataRow[],
    field: string,
): TestDataRow | undefined {
    return rows.find(
        row =>
            normalize(row.section) === 'meta' &&
            normalize(row.standardFieldName) ===
                normalize(field)
    );
}

function parseChannels(
    value: CellValue | undefined,
    allowedChannels: readonly Channel[],
): Channel[] {
    if (isBlank(value)) {
        return [];
    }

    if (typeof value !== 'string') {
        throw new Error(
            'Channel must contain comma-separated channel names.'
        );
    }

    const tokens = value.split(',').map(
        token => token.trim()
    );

    const channels = new Set<Channel>();

    for (const token of tokens) {
        if (token === '') {
            throw new Error(
                'Channel contains an empty channel name.'
            );
        }

        if (normalize(token) === 'all') {
            throw new Error(
                "Channel does not support 'ALL'."
            );
        }

        const channel = allowedChannels.find(
            item => normalize(item) === normalize(token)
        );

        if (!channel) {
            throw new Error(
                `Channel '${token}' is not configured ` +
                'for the selected Brand and Product. ' +
                `Allowed channels: ${allowedChannels.join(', ')}.`
            );
        }

        if (channels.has(channel)) {
            throw new Error(
                `Duplicate channel '${channel}'.`
            );
        }

        channels.add(channel);
    }

    return [...channels];
}

function parseExecutionFlag(
    value: CellValue | undefined,
): ExecutionMetadata['executionFlag'] {
    if (isBlank(value)) {
        return 'Y';
    }

    if (typeof value === 'string') {
        const flag = value.trim().toUpperCase();

        if (flag === 'Y' || flag === 'N') {
            return flag;
        }
    }

    throw new Error(
        "ExecutionFlag must contain 'Y' or 'N'."
    );
}

function parseExecutionCount(
    value: CellValue | undefined,
): number {
    if (isBlank(value)) {
        return 1;
    }

    let count: number;

    if (typeof value === 'number') {
        count = value;
    } else if (
        typeof value === 'string' &&
        /^\d+$/.test(value.trim())
    ) {
        count = Number(value.trim());
    } else {
        throw new Error(
            'ExecutionCount must contain a positive safe integer.'
        );
    }

    if (!Number.isSafeInteger(count) || count < 1) {
        throw new Error(
            'ExecutionCount must contain a positive safe integer.'
        );
    }

    return count;
}

export function validateExecutionMetadata(
    rows: TestDataRow[],
    testCaseIds: readonly string[],
    context: DataContext,
    schema: ProductSchema,
    sheetName = 'TestData',
): ExecutionMetadataValidationResult {

    const result: ExecutionMetadataValidationResult = {
        metadata: Object.create(null),
        errors: [],
    };

    const allowedChannels = getChannels(
        context.brand,
        context.product
    );

    const hasChannel = hasSchemaField(
        schema.groups,
        'Meta.Channel'
    );

    const hasExecutionFlag = hasSchemaField(
        schema.groups,
        'Meta.ExecutionFlag'
    );

    const hasExecutionCount = hasSchemaField(
        schema.groups,
        'Meta.ExecutionCount'
    );

    const channelRow = findMetadataRow(
        rows,
        'Channel'
    );

    const flagRow = findMetadataRow(
        rows,
        'ExecutionFlag'
    );

    const countRow = findMetadataRow(
        rows,
        'ExecutionCount'
    );

    for (const testCaseId of testCaseIds) {
        const initialErrorCount = result.errors.length;

        function validateField<T>(
            row: TestDataRow | undefined,
            field: string,
            code: ErrorCode,
            parser: (value: CellValue | undefined) => T,
        ): T | undefined {

            const details = {
                sheetName,
                rowNumber: row?.rowNumber,
                section: row?.section ?? 'Meta',
                standardFieldName:
                    row?.standardFieldName ?? field,
                testCaseId,
            };

            const location = row
                ? `${sheetName} row ${row.rowNumber}`
                : sheetName;

            function addError(
                errorCode: ErrorCode,
                message: string,
            ): void {
                result.errors.push(
                    createIssue(
                        errorCode,
                        `${location}, ${testCaseId}, ` +
                        `Meta.${field}: ${message}`,
                        details
                    )
                );
            }

            const cellError =
                row?.cellErrors?.[testCaseId];

            if (cellError !== undefined) {
                addError(
                    ErrorCodes.INVALID_TEST_CASE_CELL,
                    cellError
                );

                return undefined;
            }

            try {
                return parser(
                    row?.values[testCaseId]
                );
            } catch (error) {
                addError(
                    code,
                    error instanceof Error
                        ? error.message
                        : String(error)
                );

                return undefined;
            }
        }

        const metadata: ExecutionMetadata = {};

        if (hasChannel) {
            metadata.channel = validateField(
                channelRow,
                'Channel',
                ErrorCodes.INVALID_CHANNEL,
                value => parseChannels(
                    value,
                    allowedChannels
                )
            );
        }

        if (hasExecutionFlag) {
            metadata.executionFlag = validateField(
                flagRow,
                'ExecutionFlag',
                ErrorCodes.INVALID_EXECUTION_FLAG,
                parseExecutionFlag
            );
        }

        if (hasExecutionCount) {
            metadata.executionCount = validateField(
                countRow,
                'ExecutionCount',
                ErrorCodes.INVALID_EXECUTION_COUNT,
                parseExecutionCount
            );
        }

        if (result.errors.length === initialErrorCount) {
            result.metadata[testCaseId] = metadata;
        }
    }

    return result;
}
