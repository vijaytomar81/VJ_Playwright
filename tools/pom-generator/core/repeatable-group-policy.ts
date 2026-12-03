import type {
    GeneratorChange,
    PageMetadata,
    PageScan,
} from '../models/generator.types';

export function planRepeatableGroupChanges(
    scan: PageScan,
    previous: PageMetadata | undefined,
): GeneratorChange[] {
    if (!previous || previous.scope === undefined) {
        return [];
    }

    const changes: GeneratorChange[] = [];

    for (const before of previous.repeatableGroups) {
        const matches = scan.repeatableGroups.filter(
            (group) => group.key === before.key,
        );

        const after = matches.length === 1
            ? matches[0]
            : undefined;

        const reasons: string[] = [];

        if (!after) {
            reasons.push(
                'Group is missing or ambiguous.',
            );
        } else {
            if (before.instanceCount !== after.instanceCount) {
                reasons.push('Instance count changed.');
            }

            if (
                JSON.stringify(before.locator) !==
                JSON.stringify(after.locator)
            ) {
                reasons.push('Container locator changed.');
            }

            if (before.selection !== after.selection) {
                reasons.push('Selection strategy changed.');
            }

            if (before.parentKey !== after.parentKey) {
                reasons.push('Parent group changed.');
            }

            if (before.maxInstances !== after.maxInstances) {
                reasons.push('Maximum instance count changed.');
            }

            if (before.publicIndexBase !== after.publicIndexBase) {
                reasons.push('Public index base changed.');
            }
        }

        if (reasons.length) {
            changes.push({
                kind: 'group-changed',
                elementName: before.name,
                description:
                    `REVIEW REQUIRED: Repeatable group ` +
                    `"${before.name}". ${reasons.join(' ')}`,
                safeToApply: false,
            });
        }
    }

    return changes;
}