import type {
    CellValue,
    FieldMapping,
    ProductSchema,
    RepeatedGroup,
} from '../types/dataLayer.types';

export function normalize(value: string): string {
    return value.trim().toLowerCase();
}

export function readText(value: CellValue): string {
    return typeof value === 'string'
        ? value.trim()
        : '';
}

export function escapePattern(value: string): string {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}

export function buildFieldPatterns(
    schema: ProductSchema
): RegExp[] {

    const patterns: RegExp[] = [];

    function addPattern(pattern: string): void {

        patterns.push(
            new RegExp(`^${pattern}$`, 'i')
        );
    }

    function walkFields(
        fields: FieldMapping,
        prefix = ''
    ): void {

        for (const value of Object.values(fields)) {

            if (typeof value === 'string') {

                addPattern(
                    prefix + escapePattern(value)
                );

            } else {

                walkFields(value, prefix);
            }
        }
    }

    function walkRepeatedGroups(
        groups: Record<string, RepeatedGroup>,
        prefix = ''
    ): void {

        for (const group of Object.values(groups)) {

            addPattern(
                prefix +
                escapePattern(group.countField)
            );

            const indexedPrefix =
                prefix +
                escapePattern(group.section) +
                '\\[[1-9][0-9]*\\]\\.';

            walkFields(
                group.fields,
                indexedPrefix
            );

            walkRepeatedGroups(
                group.repeatedGroups ?? {},
                indexedPrefix
            );
        }
    }

    walkFields(schema.groups);

    walkRepeatedGroups(
        schema.repeatedGroups ?? {}
    );

    return patterns;
}
