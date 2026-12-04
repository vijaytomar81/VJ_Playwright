import {
    ALL_BRANDS,
    BrandHierarchy,
    type Brand,
} from './brand.config';

import type { Channel } from './channel.config';
import type { Product } from './product.config';

import type {
    BusinessConfiguration,
    ConfigurationValidationResult,
} from './config.types';

/**
 * Returns all configured brands.
 */
export function getBrands(): readonly Brand[] {
    return ALL_BRANDS;
}

/**
 * Returns the products configured for a brand.
 */
export function getProducts(
    brand: Brand,
): readonly Product[] {
    const brandConfig = BrandHierarchy[brand];

    if (!brandConfig) {
        return [];
    }

    return Object.keys(brandConfig) as Product[];
}

/**
 * Returns the channels configured for
 * a Brand + Product combination.
 */
export function getChannels(
    brand: Brand,
    product: Product,
): readonly Channel[] {
    const brandConfig: Partial<
        Record<Product, readonly Channel[]>
    > | undefined = BrandHierarchy[brand];

    return brandConfig?.[product] ?? [];
}

/**
 * Checks whether the supplied brand exists.
 */
export function isValidBrand(
    brand: string,
): brand is Brand {
    return getBrands().includes(
        brand as Brand,
    );
}

/**
 * Checks whether the product belongs
 * to the supplied brand.
 */
export function isValidProduct(
    brand: Brand,
    product: string,
): product is Product {
    return getProducts(brand).includes(
        product as Product,
    );
}

/**
 * Checks whether the channel belongs
 * to the supplied Brand + Product.
 */
export function isValidChannel(
    brand: Brand,
    product: Product,
    channel: string,
): channel is Channel {
    return getChannels(
        brand,
        product,
    ).includes(
        channel as Channel,
    );
}

/**
 * Checks a complete Brand → Product → Channel combination.
 */
export function isValidCombination(
    brand: Brand,
    product: Product,
    channel: Channel,
): boolean {
    return isValidBrand(brand) &&
        isValidProduct(brand, product) &&
        isValidChannel(brand, product, channel);
}

/**
 * Validates a complete business configuration.
 */
export function validateConfiguration(
    config: BusinessConfiguration,
): ConfigurationValidationResult {
    if (!isValidBrand(config.brand)) {
        return {
            valid: false,
            message:
                `Unsupported brand: ${config.brand}`,
        };
    }

    if (!isValidProduct(
        config.brand,
        config.product,
    )) {
        return {
            valid: false,
            message:
                `Product '${config.product}' is not configured ` +
                `for brand '${config.brand}'.`,
        };
    }

    if (!isValidChannel(
        config.brand,
        config.product,
        config.channel,
    )) {
        return {
            valid: false,
            message:
                `Channel '${config.channel}' is not configured ` +
                `for ${config.brand}/${config.product}.`,
        };
    }

    return {
        valid: true,
    };
}

/**
 * Throws an error when the supplied configuration
 * is not a valid Brand → Product → Channel combination.
 */
export function assertValidConfiguration(
    config: BusinessConfiguration,
): void {
    const result =
        validateConfiguration(config);

    if (!result.valid) {
        throw new Error(
            result.message ??
            'Invalid Brand/Product/Channel configuration.',
        );
    }
}