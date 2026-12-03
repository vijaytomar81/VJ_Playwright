import type {
    LocatorDefinition,
    RepeatableGroup,
} from '../models/generator.types';

import type {
    DetectedRepeatableGroup,
} from './repeatable-group-detector';

export interface RepeatableMembership {
    group: DetectedRepeatableGroup;
    instance: number;
    section: Element;
}

export function findRepeatableMembership(
    element: Element,
    groups: readonly DetectedRepeatableGroup[],
): RepeatableMembership | undefined {
    for (const group of groups) {
        for (const section of group.sections) {
            if (section.element.contains(element)) {
                return {
                    group,
                    instance: section.index,
                    section: section.element,
                };
            }
        }
    }

    return undefined;
}

function isStableAttribute(value: string): boolean {
    return Boolean(value) &&
        !/^(react-select-|css-|sc-|jsx-)/i.test(value);
}

function getSectionLocator(
    group: DetectedRepeatableGroup,
): LocatorDefinition | undefined {
    if (!group.locator) return undefined;

    return {
        primary: group.locator,
        fallbacks: [],
    };
}

function toStoredRepeatableGroup(
    group: DetectedRepeatableGroup,
): RepeatableGroup | undefined {
    const locator = getSectionLocator(group);
    if (!locator) return undefined;

    return {
        key: group.key,
        name: group.name,
        ...(group.parentKey
            ? { parentKey: group.parentKey }
            : {}),
        locator,
        instanceCount: group.sections.length,
        selection: group.selection,
        publicIndexBase: 1,
    };
}

export function collectRepeatableGroups(
    detected: readonly DetectedRepeatableGroup[],
    warnings: string[],
): RepeatableGroup[] {
    const result: RepeatableGroup[] = [];

    for (const group of detected) {
        if (group.confidence < 0.9) {
            warnings.push(
                `Repeatable group "${group.name}" has low confidence ` +
                `(${group.confidence.toFixed(2)}).`,
            );
            continue;
        }

        const stored = toStoredRepeatableGroup(group);

        if (!stored) {
            warnings.push(
                `Repeatable group "${group.name}" has no validated ` +
                'section locator and was not persisted.',
            );
            continue;
        }

        result.push(stored);
    }

    return result;
}

export function getActiveRepeatableGroups(
    detected: readonly DetectedRepeatableGroup[],
    persisted: readonly RepeatableGroup[],
): DetectedRepeatableGroup[] {
    const keys = new Set(
        persisted.map((group) => group.key),
    );

    return detected.filter(
        (group) => keys.has(group.key),
    );
}

function validateRepeatableLocator(
    group: DetectedRepeatableGroup,
    root: ParentNode,
): boolean {
    const locator = group.locator;

    if (!locator || locator.strategy !== 'css') {
        return false;
    }

    const selector = locator.value;

    if (
        !selector.startsWith('.') ||
        !isStableAttribute(selector.slice(1))
    ) {
        return false;
    }

    try {
        const matches = Array.from(
            root.querySelectorAll(selector),
        );

        if (matches.length !== group.sections.length) {
            return false;
        }

        return group.sections.every(
            (section, index) =>
                matches[index] === section.element,
        );
    } catch {
        return false;
    }
}

export function filterValidatedRepeatables(
    groups: readonly DetectedRepeatableGroup[],
    root: ParentNode,
    warnings: string[],
): DetectedRepeatableGroup[] {
    return groups.filter((group) => {
        if (!validateRepeatableLocator(group, root)) {
            warnings.push(
                `Repeatable group "${group.name}" does not have a ` +
                'unique, ordered section selector.',
            );
            return false;
        }

        return true;
    });
}

export function filterScopedRepeatables(
    groups: readonly DetectedRepeatableGroup[],
    controls: readonly Element[],
    includes: (element: Element) => boolean,
    warnings: string[],
): DetectedRepeatableGroup[] {
    return groups.filter((group) => {
        const members = controls.filter((control) =>
            group.sections.some((section) =>
                section.element.contains(control),
            ),
        );

        const included = members.filter(includes);

        if (!included.length) {
            return false;
        }

        if (included.length !== members.length) {
            warnings.push(
                `Repeatable group "${group.name}" was not retained: ` +
                'Some controls are outside the generation scope.',
            );

            return false;
        }

        return true;
    });
}
