import { getAppLocale, intlLocale, type AppLocale } from './locale';

const weekdays = {
    el: ['Κυ', 'Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα'],
    en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
};

export function formatDayOfWeekShort(value: Date, locale: AppLocale = getAppLocale()): string {
    return weekdays[locale][value.getDay()];
}

/** Short month name for calendar month 1–12 (chart axes). */
export function formatMonthShort(monthNumber: number, locale: AppLocale = getAppLocale()): string {
    return new Date(2024, monthNumber - 1, 1).toLocaleString(intlLocale(locale), { month: 'short' });
}

/** Jan–Dec short labels for calendar-month chart axes. */
export function chartMonthShortLabels(locale: AppLocale = getAppLocale()): string[] {
    return Array.from({ length: 12 }, (_, i) => formatMonthShort(i + 1, locale));
}

/** YYYY-MM → localized “Sep 2025” for chart axes. */
export function formatMonthYearShort(
    iso: `${number}-${string}`,
    locale: AppLocale = getAppLocale()
): string {
    const [y, m] = iso.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleString(intlLocale(locale), { month: 'short', year: 'numeric' });
}

/** Long month name uppercased (matches monthly report API monthName). */
export function formatMonthLongUpper(
    year: number,
    monthNumber: number,
    locale: AppLocale = getAppLocale()
): string {
    return new Date(year, monthNumber - 1, 1)
        .toLocaleString(intlLocale(locale), { month: 'long' })
        .toUpperCase();
}
