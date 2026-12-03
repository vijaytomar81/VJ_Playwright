import type {
    ElementGroup,
    LocatorDefinition,
} from '../models/generator.types';
import type { DetectedGroup } from './group-detector';

export interface RadioGroupValidationResult {
    groups: ElementGroup[];
    warnings: string[];
}

const RADIO_SELECTOR = 'input[type="radio"], [role="radio"]';
const GROUP_SELECTOR = '[role="group"], [role="radiogroup"]';

function clean(value: string | null | undefined): string {
    return (value ?? '').replace(/\s+/g, ' ').trim();
}

function referencedName(element: Element): string {
    const ids = clean(element.getAttribute('aria-labelledby'))
        .split(/\s+/)
        .filter(Boolean);

    if (!ids.length) return '';

    const parts: string[] = [];

    for (const id of ids) {
        const referenced = element.ownerDocument.getElementById(id);
        if (!referenced) return '';

        const text = clean(referenced.textContent);
        if (!text) return '';

        parts.push(text);
    }

    return parts.join(' ');
}

function groupName(element: Element): string {
    return (
        referencedName(element) ||
        clean(element.getAttribute('aria-label'))
    );
}

function radioName(element: HTMLInputElement): string {
    const referenced = referencedName(element);
    if (referenced) return referenced;

    const ariaLabel = clean(element.getAttribute('aria-label'));
    if (ariaLabel) return ariaLabel;

    const labels = Array.from(element.labels ?? [])
        .map((label) => clean(label.textContent))
        .filter(Boolean);

    return labels.join(' ');
}

function isNativeRadio(
    element: Element,
): element is HTMLInputElement {
    return (
        element instanceof HTMLInputElement &&
        element.type === 'radio'
    );
}

function isRadio(element: Element): boolean {
    return (
        isNativeRadio(element) ||
        element.getAttribute('role') === 'radio'
    );
}

function collectRadios(element: ParentNode): Element[] {
    return Array.from(
        element.querySelectorAll(RADIO_SELECTOR),
    ).filter(isRadio);
}

function hasNestedRadioGroup(element: Element): boolean {
    return Array.from(
        element.querySelectorAll(GROUP_SELECTOR),
    ).some((nested) => collectRadios(nested).length > 0);
}

function sameSelectionSet(
    first: HTMLInputElement,
    candidate: HTMLInputElement,
): boolean {
    return (
        first.name === candidate.name &&
        first.form === candidate.form &&
        first.getRootNode() === candidate.getRootNode()
    );
}

function validateSelectionSet(
    element: Element,
    radios: readonly HTMLInputElement[],
): string | undefined {
    const first = radios[0];

    if (!first.name.trim()) {
        return 'Native radio options have no usable name attribute.';
    }

    for (const radio of radios) {
        if (!sameSelectionSet(first, radio)) {
            return (
                'Group contains multiple native radio selection sets.'
            );
        }
    }

    const tree = first.getRootNode();

    if (
        !(tree instanceof Document) &&
        !(tree instanceof DocumentFragment) &&
        !(tree instanceof Element)
    ) {
        return 'Cannot validate the native radio selection tree.';
    }

    const peers = Array.from(
        tree.querySelectorAll('input[type="radio"]'),
    ).filter(isNativeRadio);

    const externalPeer = peers.some((peer) =>
        sameSelectionSet(first, peer) &&
        !element.contains(peer)
    );

    if (externalPeer) {
        return (
            'Native radio selection set extends outside the group.'
        );
    }

    return undefined;
}

function validateOptionNames(
    radios: readonly HTMLInputElement[],
): string | undefined {
    const names = new Set<string>();

    for (const radio of radios) {
        const name = radioName(radio);
        const normalized = name.toLowerCase();

        if (!name) {
            return 'A radio option has no accessible name.';
        }

        if (names.has(normalized)) {
            return `Duplicate radio option name "${name}".`;
        }

        names.add(normalized);
    }

    return undefined;
}

function validateOptions(
    element: Element,
    includes?: (element: Element) => boolean,
): string | undefined {
    const radios = collectRadios(element);

    if (!radios.length) {
        return 'Group contains no radio options.';
    }

    if (hasNestedRadioGroup(element)) {
        return 'Group contains a nested explicit radio group.';
    }

    const nativeRadios = radios.filter(isNativeRadio);

    if (nativeRadios.length !== radios.length) {
        return 'Group contains unsupported custom ARIA radio options.';
    }

    const selectionError = validateSelectionSet(
        element,
        nativeRadios,
    );

    if (selectionError) {
        return selectionError;
    }

    const nameError = validateOptionNames(nativeRadios);

    if (nameError) {
        return nameError;
    }

    if (includes && radios.some((radio) => !includes(radio))) {
        return 'Radio group contains options outside the generation scope.';
    }

    return undefined;
}


function validateGroup(
    group: DetectedGroup,
    root: ParentNode,
    includes?: (element: Element) => boolean,
): { locator?: LocatorDefinition; reason?: string } {
    const element = group.element;
    const role = element.getAttribute('role');

    if (role !== 'group' && role !== 'radiogroup') {
        return { reason: 'Not an explicit ARIA radio group.' };
    }

    const name = groupName(element);

    if (!name) {
        return { reason: 'Group has no explicit accessible name.' };
    }

    if (name !== group.name) {
        return { reason: 'Detected group name differs from ARIA name.' };
    }

    const matching = Array.from(
        root.querySelectorAll(GROUP_SELECTOR),
    ).filter((candidate) =>
        candidate.getAttribute('role') === role &&
        groupName(candidate) === name
    );

    if (matching.length !== 1 || matching[0] !== element) {
        return {
            reason: `Group role/name matches ${matching.length} elements.`,
        };
    }

    const optionError = validateOptions(element, includes);

    if (optionError) {
        return { reason: optionError };
    }

    return {
        locator: {
            primary: {
                strategy: 'role',
                value: role,
                role,
                name,
                exact: true,
            },
            fallbacks: [],
        },
    };
}


export function validateRadioGroups(
    detected: readonly DetectedGroup[],
    root: ParentNode,
    includes?: (element: Element) => boolean,
): RadioGroupValidationResult {
    const groups: ElementGroup[] = [];
    const warnings: string[] = [];

    for (const group of detected) {
        const element = group.element;

        const base: ElementGroup = {
            key: group.key,
            name: group.name,
            source: group.source,
            ...(group.parentKey
                ? { parentKey: group.parentKey }
                : {}),
        };

        const containsRadio = collectRadios(element).length > 0;

        if (!containsRadio) {
            groups.push(base);
            continue;
        }

        const result = validateGroup(group, root, includes);

        if (result.locator) {
            groups.push({
                ...base,
                locator: result.locator,
            });
        } else {
            groups.push(base);

            // Nested structural containers are expected to lack
            // an explicit ARIA role; avoid noisy warnings for them.
            if (
                element.getAttribute('role') === 'group' ||
                element.getAttribute('role') === 'radiogroup'
            ) {
                warnings.push(
                    `Radio group "${group.name}" was not validated: ` +
                    (result.reason ?? 'Unknown reason.'),
                );
            }
        }
    }

    return { groups, warnings };
}
