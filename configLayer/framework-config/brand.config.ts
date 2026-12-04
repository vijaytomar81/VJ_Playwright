import { Channels } from './channel.config';
import { Products } from './product.config';

/**
 * Brands supported by the automation framework.
 */
export const Brands = {
    AZO: 'AZO',
    BRI: 'BRI',
    FERRY: 'FERRY',
} as const;

export type Brand =
    typeof Brands[keyof typeof Brands];

export const ALL_BRANDS: readonly Brand[] =
    Object.values(Brands);

/**
 * Authoritative Brand → Product → Channel hierarchy.
 *
 * Only combinations configured here are considered valid.
 */
export const BrandHierarchy = {
    [Brands.AZO]: {
        [Products.MOTOR]: [
            Channels.DJ,
            Channels.CNF,
            Channels.CTM,
            Channels.GOCO,
            Channels.MSM,
        ],

        [Products.HOME]: [
            Channels.DJ,
            Channels.CNF,
            Channels.CTM,
            Channels.GOCO,
            Channels.MSM,
        ],
    },

    [Brands.BRI]: {
        [Products.MOTOR]: [
            Channels.DJ,
            Channels.CNF,
            Channels.CTM,
            Channels.GOCO,
            Channels.MSM,
        ],
    },

    [Brands.FERRY]: {
        [Products.MOTOR]: [
            Channels.VW,
            Channels.AUDI,
            Channels.SKODA,
            Channels.SEAT,
            Channels.CUPRA,
        ],
    },
} as const;