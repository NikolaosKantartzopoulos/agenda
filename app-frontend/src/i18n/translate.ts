import { getAppLocale, type AppLocale } from './locale';
import { englishUi, greekUi } from './messages/ui';

/** Only call this for application copy, never arbitrary user-entered content. */
export function translate(source: string, values: readonly unknown[] = [], locale: AppLocale = getAppLocale()): string {
    const catalog = locale === 'el' ? greekUi : englishUi;
    const message = Object.hasOwn(catalog, source) ? catalog[source] : source;
    return message.replace(/&(nbsp|amp|apos|quot|lt|gt);/g, (_, entity: string) => ({
        nbsp: '\u00a0', amp: '&', apos: "'", quot: '"', lt: '<', gt: '>',
    })[entity] ?? _).replace(/\{(\d+)\}/g, (_, index: string) => String(values[Number(index)] ?? `{${index}}`));
}
