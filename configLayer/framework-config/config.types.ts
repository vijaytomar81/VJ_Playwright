import type { Brand } from './brand.config';
import type { Product } from './product.config';
import type { Channel } from './channel.config';

/**
 * Represents one complete business configuration.
 * Validity is determined by the framework configuration.
 */
export interface BusinessConfiguration {
    brand: Brand;
    product: Product;
    channel: Channel;
}

/**
 * Used while a configuration is being selected.
 *
 * Example:
 * Brand selected first,
 * then Product,
 * then Channel.
 */
export interface ConfigurationSelection {
    brand: Brand;
    product?: Product;
    channel?: Channel;
}

/**
 * Result returned by configuration validation.
 */
export interface ConfigurationValidationResult {
    valid: boolean;
    message?: string;
}