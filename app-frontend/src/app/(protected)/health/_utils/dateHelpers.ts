export { formatDate as formatDisplayDate } from '@/lib/ui/formatDateTime';

export function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

export function daysAgoIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
}

/** Start date for an inclusive window of N calendar days ending today. */
export function lastNDaysFromIso(dayCount: number): string {
    return daysAgoIso(Math.max(0, dayCount - 1));
}

/** ISO date N months before an anchor date (YYYY-MM-DD). */
export function monthsBeforeIso(anchorIso: string, months: number): string {
    const d = new Date(`${anchorIso}T12:00:00`);
    d.setMonth(d.getMonth() - months);
    return d.toISOString().slice(0, 10);
}

export function monthsAgoIso(months: number): string {
    const d = new Date();
    d.setMonth(d.getMonth() - months);
    return d.toISOString().slice(0, 10);
}

/** Earliest date used for the "All" preset when loading health logs. */
export const ALL_TIME_FROM_ISO = '2000-01-01';

/** Inclusive calendar days between two ISO dates (YYYY-MM-DD). */
export function countInclusiveCalendarDays(fromIso: string, toIso: string): number {
    const start = new Date(`${fromIso}T12:00:00`);
    const end = new Date(`${toIso}T12:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
        return 0;
    }
    const dayMs = 24 * 60 * 60 * 1000;
    return Math.floor((end.getTime() - start.getTime()) / dayMs) + 1;
}
