import {
    isValidCombination,
} from '../../configLayer/framework-config';

import type {
    Brand,
    Product,
    Channel,
} from '../../configLayer/framework-config';

import type {
    DataContext,
    ConfiguredDataSource,
} from '../types/dataLayer.types';

import {
    DataSourceConfig,
} from '../config/dataSource.config';

export function getDataSource(
    context: DataContext,
): ConfiguredDataSource | undefined {

    const { brand, product, channel } = context;

    if (!isValidCombination(brand, product, channel)) {
        return undefined;
    }

    const config: Partial<
        Record<Brand,
            Partial<Record<Product,
                Partial<Record<Channel, ConfiguredDataSource>>
            >>
        >
    > = DataSourceConfig;

    return config[brand]?.[product]?.[channel];
}
