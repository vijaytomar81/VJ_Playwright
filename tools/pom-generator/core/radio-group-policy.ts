import type {
    ElementGroup,
    GeneratorChange,
    PageMetadata,
    PageScan,
    ScannedElement,
    StoredAction,
} from '../models/generator.types';

import {
    comparePageElements,
} from '../comparison/element-matcher';

import {
    deriveRadioGroupNames,
} from './radio-group-namer';

/**
 * A radio group must have a validated, exact role locator
 * and a usable semantic name before generating an action.
 */
export function isEligibleRadioGroup(
    group: ElementGroup,
): boolean {
    const candidate = group.locator?.primary;

    return Boolean(
        candidate?.strategy === 'role' &&
        (
            candidate.role === 'group' ||
            candidate.role === 'radiogroup'
        ) &&
        candidate.exact === true &&
        candidate.name?.trim() &&
        deriveRadioGroupNames(candidate.name),
    );
}

/**
 * Determine whether a scanned element belongs to a group,
 * either directly or through a nested structural container.
 */
function belongsToGroup(
    element: ScannedElement,
    groupKey: string,
): boolean {
    return (
        element.groupKey === groupKey ||
        element.fingerprint.groupPath.includes(groupKey)
    );
}

/**
 * Group-level radio actions do not currently support
 * indexed or repeatable group selection.
 */
function isRepeatableRadioGroup(
    group: ElementGroup,
    scan: PageScan,
): boolean {
    if (scan.elements.some((element) =>
        element.kind === 'radio' &&
        Boolean(element.repeatableGroupKey) &&
        belongsToGroup(element, group.key)
    )) {
        return true;
    }

    const ancestors = new Set<string>();
    const groupsByKey = new Map(
        scan.groups.map((item) => [item.key, item]),
    );

    let current: ElementGroup | undefined = group;

    while (current) {
        if (ancestors.has(current.key)) {
            return true;
        }

        ancestors.add(current.key);

        current = current.parentKey
            ? groupsByKey.get(current.parentKey)
            : undefined;
    }

    return scan.repeatableGroups.some((repeatable) =>
        ancestors.has(repeatable.key) ||
        Boolean(
            repeatable.parentKey &&
            ancestors.has(repeatable.parentKey),
        )
    );
}

/**
 * Collect groups that can safely expose a non-indexed
 * radio selection action.
 */
function eligibleGroups(scan: PageScan): ElementGroup[] {
    return scan.groups.filter((group) =>
        isEligibleRadioGroup(group) &&
        !isRepeatableRadioGroup(group, scan)
    );
}

/**
 * Resolve the nearest eligible radio group.
 *
 * Structural wrappers may exist between the radio
 * input and its validated group container.
 */
function coveringGroup(
    element: ScannedElement,
    groups: ReadonlyMap<string, ElementGroup>,
): ElementGroup | undefined {
    if (
        element.kind !== 'radio' ||
        element.repeatableGroupKey
    ) {
        return undefined;
    }

    if (element.groupKey) {
        const direct = groups.get(element.groupKey);

        if (direct) {
            return direct;
        }
    }

    const path = element.fingerprint.groupPath;

    for (let index = path.length - 1; index >= 0; index--) {
        const group = groups.get(path[index]);

        if (group) {
            return group;
        }
    }

    return undefined;
}

/**
 * Produce a logical generation scan without modifying
 * the original browser scan or its diagnostics.
 *
 * Existing individual radio elements remain protected.
 * Only new radio options covered by an eligible group
 * may be excluded from individual generation.
 */
export function applyRadioGroupPolicy(
    scan: PageScan,
    previous?: PageMetadata,
): PageScan {
    const groups = new Map(
        eligibleGroups(scan).map((group) => [
            group.key,
            group,
        ]),
    );

    if (groups.size === 0) {
        return scan;
    }

    const comparison = comparePageElements(
        scan,
        previous?.elements ?? [],
    );

    // Do not suppress candidates while existing element
    // identities remain unresolved.
    if (
        comparison.ambiguous > 0 ||
        comparison.notFound > 0
    ) {
        return scan;
    }

    const newIds = new Set(
        comparison.matches
            .filter((match) => match.status === 'new')
            .map((match) => match.scannedId),
    );

    const elements = scan.elements.filter((element) => {
        if (!newIds.has(element.temporaryId)) {
            return true;
        }

        return !coveringGroup(element, groups);
    });

    return {
        ...scan,
        elements,
    };
}

/**
 * Append missing radio group actions.
 *
 * Existing action IDs, method names and group
 * associations are preserved.
 */
export function appendRadioGroupActions(
    scan: PageScan,
    actions: StoredAction[],
    nextActionKey: () => string,
): void {
    const methodNames = new Set(
        actions.map((action) => action.methodName),
    );

    for (const group of eligibleGroups(scan)) {
        const existing = actions.filter((action) =>
            action.operation === 'selectRadio' &&
            action.groupKey === group.key
        );

        if (existing.length > 1) {
            throw new Error(
                `Multiple radio actions reference group "${group.key}".`,
            );
        }

        if (existing.length === 1) {
            continue;
        }

        const name = group.locator?.primary.name;
        const names = name
            ? deriveRadioGroupNames(name)
            : undefined;

        if (!names) {
            continue;
        }

        const methodName = names.actionName;

        if (methodNames.has(methodName)) {
            throw new Error(
                `Radio group action name collision: "${methodName}".`,
            );
        }

        actions.push({
            stableKey: nextActionKey(),
            groupKey: group.key,
            methodName,
            operation: 'selectRadio',
        });

        methodNames.add(methodName);
    }
}


/**
 * Plan radio group changes using the original browser scan.
 *
 * Existing actions must retain their validated group identity.
 * New actions are reported without assigning speculative IDs.
 */
export function planRadioGroupChanges(
    scan: PageScan,
    previous: PageMetadata | undefined,
    plannedElementMethods: readonly string[] = [],
): GeneratorChange[] {
    const changes: GeneratorChange[] = [];
    const eligible = eligibleGroups(scan);
    const actions = previous?.actions ?? [];
    const methodNames = new Set([
        ...actions.map((action) => action.methodName),
        ...plannedElementMethods,
    ]);

    for (const action of actions) {
        if (action.operation !== 'selectRadio') continue;

        const beforeGroups = previous?.groups.filter(
            (group) => group.key === action.groupKey,
        ) ?? [];
        const afterGroups = scan.groups.filter(
            (group) => group.key === action.groupKey,
        );

        const before = beforeGroups[0]?.locator?.primary;
        const after = afterGroups[0]?.locator?.primary;

        if (
            beforeGroups.length === 1 &&
            afterGroups.length === 1 &&
            isEligibleRadioGroup(beforeGroups[0]) &&
            eligible.some((group) => group.key === action.groupKey) &&
            before?.role === after?.role &&
            before?.name === after?.name
        ) {
            continue;
        }

        changes.push({
            kind: 'group-changed',
            actionKey: action.stableKey,
            elementName: action.methodName,
            description:
                `REVIEW REQUIRED: Radio group identity changed ` +
                `or is ineligible for "${action.methodName}" ` +
                `(${action.groupKey}).`,
            safeToApply: false,
        });
    }

    for (const group of eligible) {
        const existing = actions.filter((action) =>
            action.operation === 'selectRadio' &&
            action.groupKey === group.key
        );

        if (existing.length > 1) {
            changes.push({
                kind: 'action-conflict',
                elementName: group.name,
                description:
                    `Multiple radio actions reference ` +
                    `group "${group.key}".`,
                safeToApply: false,
            });
            continue;
        }

        if (existing.length === 1) continue;

        const name = group.locator?.primary.name;
        const names = name
            ? deriveRadioGroupNames(name)
            : undefined;

        if (!names) continue;

        const methodName = names.actionName;

        if (methodNames.has(methodName)) {
            changes.push({
                kind: 'action-conflict',
                elementName: methodName,
                description:
                    `Radio group action name collision: ` +
                    `"${methodName}" (${group.key}).`,
                safeToApply: false,
            });
            continue;
        }

        changes.push({
            kind: 'action-added',
            elementName: methodName,
            description:
                `New radio group action "${methodName}" ` +
                `can be generated for "${group.name}".`,
            safeToApply: true,
        });

        methodNames.add(methodName);
    }

    return changes;
}
