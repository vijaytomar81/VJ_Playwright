import type { ProductSchema } from '../types/dataLayer.types';
import { motorGroups } from './motor.groups';
import { motorRepeatedGroups } from './motor.repeatedGroups';

export const motorSchema: ProductSchema = {
    groups: motorGroups,
    repeatedGroups: motorRepeatedGroups,
};
