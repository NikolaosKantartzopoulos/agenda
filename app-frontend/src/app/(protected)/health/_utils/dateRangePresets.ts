import { translate as tr } from '@/i18n/translate';
import { ALL_TIME_FROM_ISO, lastNDaysFromIso, monthsAgoIso, todayIso } from './dateHelpers';
import { HEALTH_DEFAULT_RANGE_DAYS } from './healthTableConstants';

export type DateRangePresetId = '7d' | '30d' | '3m' | '6m' | '9m' | '12m' | 'all';

export type DateRangePreset = {
    id: DateRangePresetId;
    label: string;
    from: string;
    to: string;
};

export function getDateRangePresets(): DateRangePreset[] {
    const to = todayIso();
    return [
        { id: '7d', label: tr("7d"), from: lastNDaysFromIso(7), to },
        { id: '30d', label: tr("30d"), from: lastNDaysFromIso(HEALTH_DEFAULT_RANGE_DAYS), to },
        { id: '3m', label: tr("3m"), from: monthsAgoIso(3), to },
        { id: '6m', label: tr("6m"), from: monthsAgoIso(6), to },
        { id: '9m', label: tr("9m"), from: monthsAgoIso(9), to },
        { id: '12m', label: tr("12m"), from: monthsAgoIso(12), to },
        { id: 'all', label: tr("All"), from: ALL_TIME_FROM_ISO, to },
    ];
}

export function defaultHealthDateRange(): { from: string; to: string } {
    const to = todayIso();
    return { from: lastNDaysFromIso(HEALTH_DEFAULT_RANGE_DAYS), to };
}

export function dateRangeForPreset(id: DateRangePresetId): { from: string; to: string } {
    const preset = getDateRangePresets().find((p) => p.id === id);
    if (!preset) {
        return defaultHealthDateRange();
    }
    return { from: preset.from, to: preset.to };
}

/** Default range for `/health/cycling/routes-by-time` when URL has no `from`/`to`. */
export function defaultRoutesByTimeDateRange(): { from: string; to: string } {
    return dateRangeForPreset('6m');
}

export function matchDateRangePreset(from: string, to: string): DateRangePresetId | null {
    const match = getDateRangePresets().find((p) => p.from === from && p.to === to);
    return match?.id ?? null;
}

/** Preset caches whose current window includes `logDate` (for targeted invalidation). */
export function presetsContainingLogDate(logDate: string): DateRangePresetId[] {
    return getDateRangePresets()
        .filter((p) => logDate >= p.from && logDate <= p.to)
        .map((p) => p.id);
}
