import type {
    FieldMapping,
    ProductSchema,
    RepeatedGroup,
} from '../../types/dataLayer.types';

import type { TemplateField } from './excelTemplate.types';

function splitFieldName(
    fieldName: string
): TemplateField {

    const separator = fieldName.lastIndexOf('.');

    if (
        separator <= 0 ||
        separator === fieldName.length - 1
    ) {
        throw new Error(
            `Invalid schema field mapping: ${fieldName}`
        );
    }

    return {
        section: fieldName.substring(0, separator),
        standardFieldName:
            fieldName.substring(separator + 1),
    };
}

export function extractFields(
    schema: ProductSchema,
    repeatCounts: Record<string, number>
): TemplateField[] {

    const fields: TemplateField[] = [];
    const fieldKeys = new Set<string>();

    // ----------------------------------------------
    // Add Unique Field
    // ----------------------------------------------

    function addField(
        qualifiedFieldName: string
    ): void {

        const field = splitFieldName(
            qualifiedFieldName
        );

        const key = JSON.stringify([
            field.section.trim().toLowerCase(),
            field.standardFieldName.trim().toLowerCase(),
        ]);

        if (fieldKeys.has(key)) {
            return;
        }

        fieldKeys.add(key);
        fields.push(field);
    }

    // ----------------------------------------------
    // Resolve Qualified Field Name
    // ----------------------------------------------

    function qualify(
        fieldName: string,
        parentSection?: string
    ): string {

        return parentSection
            ? `${parentSection}.${fieldName}`
            : fieldName;
    }

    // ----------------------------------------------
    // Expand Repeated Group
    // ----------------------------------------------

    function walkRepeatedGroup(
        groupName: string,
        group: RepeatedGroup,
        parentSection?: string,
        parentGroupPath?: string
    ): void {

        const groupPath = qualify(
            groupName,
            parentGroupPath
        );

        const count = repeatCounts[groupPath];

        if (
            !Number.isSafeInteger(count) ||
            count < 0
        ) {
            throw new Error(
                `Invalid or missing repeat count: ${groupPath}`
            );
        }

        const section = qualify(
            group.section,
            parentSection
        );

        const countField = qualify(
            group.countField,
            parentSection
        );

        addField(countField);

        for (
            let index = 1;
            index <= count;
            index++
        ) {

            const indexedSection =
                `${section}[${index}]`;

            walkGroup(
                group.fields,
                group.repeatedGroups ?? {},
                indexedSection,
                groupPath
            );
        }
    }

    // ----------------------------------------------
    // Walk Standard and Repeated Fields Together
    // ----------------------------------------------

    function walkGroup(
        mapping: FieldMapping,
        repeatedGroups: Record<string, RepeatedGroup>,
        parentSection?: string,
        parentGroupPath?: string
    ): void {

        const expandedGroups = new Set<string>();

        const repeatedEntries =
            Object.entries(repeatedGroups);

        // ------------------------------------------
        // Walk Standard Fields Recursively
        // ------------------------------------------

        function walkFields(
            currentMapping: FieldMapping
        ): void {

            for (
                const value
                of Object.values(currentMapping)
            ) {

                if (typeof value !== 'string') {

                    walkFields(value);
                    continue;
                }

                const qualifiedFieldName = qualify(
                    value,
                    parentSection
                );

                addField(qualifiedFieldName);

                // Expand repeated groups immediately
                // after their corresponding count field.

                for (
                    const [groupName, group]
                    of repeatedEntries
                ) {

                    const countField = qualify(
                        group.countField,
                        parentSection
                    );

                    if (
                        qualifiedFieldName === countField &&
                        !expandedGroups.has(groupName)
                    ) {

                        expandedGroups.add(groupName);

                        walkRepeatedGroup(
                            groupName,
                            group,
                            parentSection,
                            parentGroupPath
                        );
                    }
                }
            }
        }

        walkFields(mapping);

        // ------------------------------------------
        // Fallback for Unmapped Count Fields
        // ------------------------------------------

        for (
            const [groupName, group]
            of repeatedEntries
        ) {

            if (!expandedGroups.has(groupName)) {

                expandedGroups.add(groupName);

                walkRepeatedGroup(
                    groupName,
                    group,
                    parentSection,
                    parentGroupPath
                );
            }
        }
    }

    // ----------------------------------------------
    // Extract Complete Product Structure
    // ----------------------------------------------

    walkGroup(
        schema.groups,
        schema.repeatedGroups ?? {}
    );

    // ----------------------------------------------
    // Keep Metadata Fields Together
    // ----------------------------------------------

    return [
        ...fields.filter(
            field => field.section === 'Meta'
        ),
        ...fields.filter(
            field => field.section !== 'Meta'
        ),
    ];
}
