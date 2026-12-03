import { scanDom } from '../scanner/dom-scanner';
import type { GenerationScope } from '../models/generator.types';

export function scan(
    pageName: string,
    url: string,
    scope?: GenerationScope,
) {
    return scanDom(document, {
        pageName,
        url,
        includeHidden: false,
        scope,
    });
}
