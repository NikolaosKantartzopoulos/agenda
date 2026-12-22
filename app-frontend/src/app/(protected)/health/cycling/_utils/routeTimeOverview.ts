import type { DailyLogDto } from '../../_types/health-types';
import { defaultRoutesByTimeDateRange } from '../../_utils/dateRangePresets';
import { parseDurationSeconds } from '../../_utils/healthListColors';
import type { RouteAggregateMode } from './routeAggregateMode';
import { spanCenter } from './routeAggregateMode';
import { normalizeRouteKey, routeColorKey } from './routeColors';
import { buildNumericSpan, type NumericSpan } from './routeStats';

export type RouteTimeOverviewRow = {
    routeLabel: string;
    rideCount: number;
    totalSec: NumericSpan;
    caloriesBurned: NumericSpan;
    caloriesPerMin: NumericSpan;
};

/** One row per distinct route (unsorted; use sortRouteTimeOverviewRows). */
export function computeRouteTimeOverview(rides: DailyLogDto[]): RouteTimeOverviewRow[] {
    const byKey = new Map<
        string,
        {
            routeLabel: string;
            totalSecs: number[];
            kcal: number[];
            calMin: number[];
        }
    >();

    for (const log of rides) {
        const c = log.cycling;
        const routeLabel = normalizeRouteKey(c?.routeDescription);
        if (!routeLabel) continue;

        const key = routeColorKey(routeLabel);
        if (!key) continue;

        const sec = parseDurationSeconds(c?.totalTime);
        if (sec == null) continue;

        let entry = byKey.get(key);
        if (!entry) {
            entry = { routeLabel, totalSecs: [], kcal: [], calMin: [] };
            byKey.set(key, entry);
        }
        entry.totalSecs.push(sec);
        if (c?.caloriesBurned != null) entry.kcal.push(c.caloriesBurned);
        if (c?.caloriesPerMin != null) entry.calMin.push(c.caloriesPerMin);
    }

    return [...byKey.values()].map((entry) => ({
        routeLabel: entry.routeLabel,
        rideCount: entry.totalSecs.length,
        totalSec: buildNumericSpan(entry.totalSecs, 0),
        caloriesBurned: buildNumericSpan(entry.kcal, 0),
        caloriesPerMin: buildNumericSpan(entry.calMin, 2),
    }));
}

export function sortRouteTimeOverviewRows(
    rows: RouteTimeOverviewRow[],
    mode: RouteAggregateMode
): RouteTimeOverviewRow[] {
    return [...rows].sort(
        (a, b) => (spanCenter(a.totalSec, mode) ?? 0) - (spanCenter(b.totalSec, mode) ?? 0)
    );
}

const FIVE_MINUTES_SEC = 5 * 60;
const SNAP_TO_LOWER_SEC = 90; // 1.5 minutes — within this of a 5m mark, snap down to that mark

/**
 * Display rounding for total time on routes-by-time:
 * snap to the lower 5-minute mark if within 1.5 minutes of it, otherwise round up to the next 5 minutes.
 */
export function roundTotalTimeForDisplay(totalSec: number): number {
    const floor = Math.floor(totalSec / FIVE_MINUTES_SEC) * FIVE_MINUTES_SEC;
    const remainder = totalSec - floor;
    if (remainder < SNAP_TO_LOWER_SEC) {
        return floor;
    }
    return floor + FIVE_MINUTES_SEC;
}

export function buildRoutesByTimeHref(from: string, to: string): string {
    const params = new URLSearchParams({ from, to });
    return `/health/cycling/routes-by-time?${params.toString()}`;
}

/** Link target for Route times nav — always 6m, independent of the current page range. */
export function buildDefaultRoutesByTimeHref(): string {
    const { from, to } = defaultRoutesByTimeDateRange();
    return buildRoutesByTimeHref(from, to);
}
