import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { randomUUID } from 'node:crypto';

import type {
    DataContext,
    DataGenerationContext,
    TestData,
    ValidationIssue,
} from '../types/dataLayer.types';

import {
    ErrorCodes,
    createIssue,
} from '../errors/dataLayer.errors';

export interface FileOperationResult {
    filePath?: string;
    errors: ValidationIssue[];
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : String(error);
}

function getTimestamp(date: Date = new Date()): string {

    const pad = (value: number, length = 2): string =>
        String(value).padStart(length, '0');

    return (
        pad(date.getFullYear(), 4) +
        pad(date.getMonth() + 1) +
        pad(date.getDate()) +
        '_' +
        pad(date.getHours()) +
        pad(date.getMinutes()) +
        pad(date.getSeconds()) +
        '_' +
        pad(date.getMilliseconds(), 3)
    );
}

export function getDataFileName(
    context: DataContext,
): string {

    const { brand, product, channel } = context;

    return `${brand}_${product}_${channel}.json`;
}

export function getErrorFileName(
    context: DataGenerationContext,
    date: Date = new Date(),
): string {

    const { brand, product, channel } = context;

    const prefix = channel
        ? `${brand}_${product}_${channel}`
        : `${brand}_${product}`;

    return `${prefix}_errors_${getTimestamp(date)}.json`;
}

async function writeJsonFile(
    filePath: string,
    data: unknown,
    overwrite: boolean,
): Promise<void> {

    const temporaryPath =
        `${filePath}.${randomUUID()}.tmp`;

    try {
        await fs.writeFile(
            temporaryPath,
            JSON.stringify(data, null, 2) + '\n',
            {
                encoding: 'utf8',
                flag: 'wx',
            },
        );

        if (overwrite) {
            await fs.rename(temporaryPath, filePath);
        } else {
            await fs.link(temporaryPath, filePath);
        }
    } finally {
        await fs.rm(temporaryPath, { force: true });
    }
}

async function createOutputDirectory(
    directory: string,
): Promise<ValidationIssue[]> {

    try {
        await fs.mkdir(directory, { recursive: true });
        return [];
    } catch (error) {
        return [
            createIssue(
                ErrorCodes.OUTPUT_DIRECTORY_CREATION_FAILED,
                `Unable to create output directory '${directory}': ` +
                getErrorMessage(error),
            ),
        ];
    }
}

export async function writeDataFile(
    context: DataContext,
    outputDirectory: string,
    data: TestData,
): Promise<FileOperationResult> {

    if (Object.keys(data).length === 0) {
        return removeDataFile(context, outputDirectory);
    }

    const directory = path.resolve(outputDirectory);

    const filePath = path.join(
        directory,
        getDataFileName(context),
    );

    const errors = await createOutputDirectory(directory);

    if (errors.length > 0) {
        return { errors };
    }

    try {
        await writeJsonFile(filePath, data, true);

        return {
            filePath,
            errors: [],
        };
    } catch (error) {
        return {
            errors: [
                createIssue(
                    ErrorCodes.DATA_FILE_WRITE_FAILED,
                    `Unable to write data JSON '${filePath}': ` +
                    getErrorMessage(error),
                ),
            ],
        };
    }
}

export async function removeDataFile(
    context: DataContext,
    outputDirectory: string,
): Promise<FileOperationResult> {

    const filePath = path.resolve(
        outputDirectory,
        getDataFileName(context),
    );

    try {
        await fs.unlink(filePath);

        return { errors: [] };
    } catch (error) {

        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return { errors: [] };
        }

        return {
            errors: [
                createIssue(
                    ErrorCodes.DATA_FILE_DELETE_FAILED,
                    `Unable to remove stale data JSON '${filePath}': ` +
                    getErrorMessage(error),
                ),
            ],
        };
    }
}

export async function writeErrorFile(
    context: DataGenerationContext,
    errorOutputDirectory: string,
    issues: ValidationIssue[],
): Promise<FileOperationResult> {

    if (issues.length === 0) {
        return { errors: [] };
    }

    const directory = path.resolve(errorOutputDirectory);

    const errors = await createOutputDirectory(directory);

    if (errors.length > 0) {
        return { errors };
    }

    let timestamp = Date.now();

    while (true) {

        const filePath = path.join(
            directory,
            getErrorFileName(context, new Date(timestamp)),
        );

        try {
            await writeJsonFile(filePath, issues, false);

            return {
                filePath,
                errors: [],
            };
        } catch (error) {

            if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
                timestamp++;
                continue;
            }

            return {
                errors: [
                    createIssue(
                        ErrorCodes.ERROR_FILE_WRITE_FAILED,
                        `Unable to write error JSON '${filePath}': ` +
                        getErrorMessage(error),
                    ),
                ],
            };
        }
    }
}
