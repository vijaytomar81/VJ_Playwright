import { BrandHierarchy } from './brand.config';
import { Products } from './product.config';
import { Channels } from './channel.config';

type Hierarchy = typeof BrandHierarchy;
type BrandKey = keyof Hierarchy;

type ProductKey<B extends BrandKey> =
    keyof Hierarchy[B];

type ChannelValue<
    B extends BrandKey,
    P extends ProductKey<B>
> = Extract<
    Hierarchy[B][P],
    readonly string[]
>[number];

type FilteredConstants<T, V> = {
    readonly [K in keyof T as T[K] extends V
    ? K
    : never]: T[K];
};

/**
 * Returns only the Product constants
 * supported by the selected Brand.
 */
export function productsFor<B extends BrandKey>(
    brand: B,
): FilteredConstants<typeof Products, ProductKey<B>> {

    const supportedProducts =
        Object.keys(BrandHierarchy[brand]);

    return Object.fromEntries(
        Object.entries(Products).filter(
            ([, product]) =>
                supportedProducts.includes(product)
        )
    ) as FilteredConstants<
        typeof Products,
        ProductKey<B>
    >;
}

/**
 * Returns only the Channel constants
 * supported by the selected Brand and Product.
 */
export function channelsFor<
    B extends BrandKey,
    P extends ProductKey<B>
>(
    brand: B,
    product: P,
): FilteredConstants<typeof Channels, ChannelValue<B, P>> {

    const supportedChannels =
        BrandHierarchy[brand][product] as readonly string[];

    return Object.fromEntries(
        Object.entries(Channels).filter(
            ([, channel]) =>
                supportedChannels.includes(channel)
        )
    ) as FilteredConstants<
        typeof Channels,
        ChannelValue<B, P>
    >;
}
