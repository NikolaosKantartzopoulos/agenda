import { format, isValid, parseISO } from 'date-fns';
import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import type { FiltersState } from '../_components/types';

export function toTxDateOnly(value: string | Date | null | undefined): string {
    return value ? new Date(value).toISOString().slice(0, 10) : '';
}

export function toTxDateInput(value: string): string {
    const date = parseISO(value);
    return isValid(date) ? format(date, 'yyyy-MM-dd') : '';
}

export type DateRangePreset = { label: string; months: number };

export const TX_DATE_PRESETS_DESKTOP: DateRangePreset[] = [
    { get label() { return tr("All"); }, months: 0 },
    { get label() { return tr("1m"); }, months: 1 },
    { get label() { return tr("3m"); }, months: 3 },
    { get label() { return tr("6m"); }, months: 6 },
    { get label() { return tr("9m"); }, months: 9 },
    { get label() { return tr("12m"); }, months: 12 },
];

export const TX_DATE_PRESETS_MOBILE: DateRangePreset[] = [
    { get label() { return tr("All"); }, months: 0 },
    { label: '1', months: 1 },
    { label: '3', months: 3 },
    { label: '6', months: 6 },
    { label: '9', months: 9 },
    { label: '12', months: 12 },
];

export function isTxDatePresetActive(
    filters: Pick<FiltersState, 'dateFrom' | 'dateTo'>,
    preset: DateRangePreset,
    toDateOnly: (d: Date) => string,
    mode: 'desktop' | 'mobile'
): boolean {
    const dateFrom = filters.dateFrom || undefined;
    if (preset.months === 0) return !dateFrom;

    const dateTo = filters.dateTo || undefined;
    if (!dateFrom) return false;

    const today = new Date();
    if (dateTo && dateTo !== toDateOnly(today)) return false;

    const from = new Date(`${dateFrom}T00:00:00`);
    if (mode === 'desktop') {
        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        const diffDays = Math.round((todayMidnight.getTime() - from.getTime()) / 86400000);
        return diffDays === preset.months * 30;
    }

    const diffDays = Math.round((today.setHours(0, 0, 0, 0) - from.getTime()) / 86400000);
    return Math.abs(diffDays - preset.months * 30) <= 2;
}

export function formatTxRangeLabel(
    filters: Pick<FiltersState, 'dateFrom' | 'dateTo'>,
    toDateOnly: (d: Date) => string
): string {
    const dateFrom = filters.dateFrom || undefined;
    const dateTo = filters.dateTo || undefined;

    if (!dateFrom && !dateTo) return tr("Showing all transactions");

    const fromStr = formatDate(dateFrom) || '—';
    const toStr = formatDate(dateTo) || '—';

    let daysSuffix = '';
    if (dateFrom) {
        const start = new Date(`${dateFrom}T00:00:00`);
        const endIso = dateTo || toDateOnly(new Date());
        const end = new Date(`${endIso}T00:00:00`);
        const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
        if (diffDays > 0) daysSuffix = tr(" ({0} days)", [diffDays]);
    }

    return tr("From: {0} - To: {1}{2}", [fromStr, toStr, daysSuffix]);
}

export function applyTxDatePreset(
    preset: DateRangePreset,
    toDateOnly: (d: Date) => string
): Pick<FiltersState, 'dateFrom' | 'dateTo'> {
    if (preset.months === 0) {
        return { dateFrom: '', dateTo: '' };
    }
    const now = new Date();
    const daysInMs = preset.months * 30 * 24 * 60 * 60 * 1000;
    const targetDate = new Date(now.getTime() - daysInMs);
    return {
        dateFrom: toDateOnly(targetDate),
        dateTo: toDateOnly(new Date()),
    };
}
