import type { DailyLogDto } from '../../_types/health-types';
import { computeMedian, parseDurationSeconds } from '../../_utils/healthListColors';
import type { RouteAggregateMode } from './routeAggregateMode';
import { spanCenter } from './routeAggregateMode';
import { formatTotalSeconds } from './cyclingHelpers';
import { routesMatch } from './routeColors';

export type NumericSpan = {
    min: number | null;
    max: number | null;
    median: number | null;
    avg: number | null;
};

export type RouteDetailStats = {
    routeLabel: string;
    rideCount: number;
    firstDate: string | null;
    lastDate: string | null;
    totalDistanceKm: number;
    totalElevation: number;
    totalCaloriesBurned: number;
    totalMovingSec: number;
    totalRideSec: number;
    distanceKm: NumericSpan;
    elevation: NumericSpan;
    avgSpeed: NumericSpan;
    maxSpeed: NumericSpan;
    avgHr: NumericSpan;
    maxHr: NumericSpan;
    caloriesBurned: NumericSpan;
    caloriesPerMin: NumericSpan;
    movingSec: NumericSpan;
    totalSec: NumericSpan;
    rides: DailyLogDto[];
};

export function buildNumericSpan(values: number[], decimals = 0): NumericSpan {
    const finite = values.filter((v) => Number.isFinite(v));
    if (finite.length === 0) {
        return { min: null, max: null, median: null, avg: null };
    }
    const min = Math.min(...finite);
    const max = Math.max(...finite);
    const median = computeMedian(finite);
    const avg = finite.reduce((s, v) => s + v, 0) / finite.length;
    const factor = 10 ** decimals;
    const round = (n: number) => Math.round(n * factor) / factor;
    return {
        min: round(min),
        max: round(max),
        median: median != null ? round(median) : null,
        avg: Number.isFinite(avg) ? round(avg) : null,
    };
}

function secSpan(values: number[]): NumericSpan {
    return buildNumericSpan(values, 0);
}

export function filterRidesForRoute(
    rides: DailyLogDto[],
    routeLabel: string
): DailyLogDto[] {
    return rides
        .filter((r) => routesMatch(r.running?.routeDescription, routeLabel))
        .sort((a, b) => (a.logDate < b.logDate ? 1 : a.logDate > b.logDate ? -1 : 0));
}

export function computeRouteDetailStats(
    rides: DailyLogDto[],
    routeLabel: string
): RouteDetailStats {
    const matched = filterRidesForRoute(rides, routeLabel);

    const distanceKm: number[] = [];
    const elevation: number[] = [];
    const avgSpeed: number[] = [];
    const maxSpeed: number[] = [];
    const avgHr: number[] = [];
    const maxHr: number[] = [];
    const caloriesBurned: number[] = [];
    const caloriesPerMin: number[] = [];
    const movingSec: number[] = [];
    const totalSec: number[] = [];

    let totalDistanceKm = 0;
    let totalElevation = 0;
    let totalCaloriesBurned = 0;
    let totalMovingSec = 0;
    let totalRideSec = 0;

    for (const log of matched) {
        const c = log.running!;
        if (c.distanceKm != null) {
            distanceKm.push(c.distanceKm);
            totalDistanceKm += c.distanceKm;
        }
        if (c.elevationGain != null) {
            elevation.push(c.elevationGain);
            totalElevation += c.elevationGain;
        }
        if (c.avgSpeed != null) avgSpeed.push(c.avgSpeed);
        if (c.maxSpeed != null) maxSpeed.push(c.maxSpeed);
        if (c.avgHr != null) avgHr.push(c.avgHr);
        if (c.maxHr != null) maxHr.push(c.maxHr);
        if (c.caloriesBurned != null) {
            caloriesBurned.push(c.caloriesBurned);
            totalCaloriesBurned += c.caloriesBurned;
        }
        if (c.caloriesPerMin != null) caloriesPerMin.push(c.caloriesPerMin);
        const mov = parseDurationSeconds(c.movingTime);
        if (mov != null) {
            movingSec.push(mov);
            totalMovingSec += mov;
        }
        const tot = parseDurationSeconds(c.totalTime);
        if (tot != null) {
            totalSec.push(tot);
            totalRideSec += tot;
        }
    }

    const dates = matched.map((r) => r.logDate).sort();

    return {
        routeLabel,
        rideCount: matched.length,
        firstDate: dates.length > 0 ? dates[0] : null,
        lastDate: dates.length > 0 ? dates[dates.length - 1] : null,
        totalDistanceKm: Math.round(totalDistanceKm * 100) / 100,
        totalElevation,
        totalCaloriesBurned,
        totalMovingSec,
        totalRideSec,
        distanceKm: buildNumericSpan(distanceKm, 2),
        elevation: buildNumericSpan(elevation, 0),
        avgSpeed: buildNumericSpan(avgSpeed, 1),
        maxSpeed: buildNumericSpan(maxSpeed, 1),
        avgHr: buildNumericSpan(avgHr, 0),
        maxHr: buildNumericSpan(maxHr, 0),
        caloriesBurned: buildNumericSpan(caloriesBurned, 0),
        caloriesPerMin: buildNumericSpan(caloriesPerMin, 2),
        movingSec: secSpan(movingSec),
        totalSec: secSpan(totalSec),
        rides: matched,
    };
}

export function formatSpanCenter(
    span: NumericSpan,
    mode: RouteAggregateMode,
    decimals = 0
): string {
    const center = spanCenter(span, mode);
    if (center == null || !Number.isFinite(center)) return '—';
    return decimals > 0 ? center.toFixed(decimals) : String(Math.round(center));
}

export function formatSpanMinMax(span: NumericSpan, decimals = 0): string {
    if (span.min == null || span.max == null) return '—';
    const fmt = (n: number) => (decimals > 0 ? n.toFixed(decimals) : String(Math.round(n)));
    return `${fmt(span.min)} – ${fmt(span.max)}`;
}

export function formatSecSpanCenter(span: NumericSpan, mode: RouteAggregateMode): string {
    const center = spanCenter(span, mode);
    if (center == null || !Number.isFinite(center)) return '—';
    return formatTotalSeconds(center);
}

export function formatSecSpanMinMax(span: NumericSpan): string {
    if (span.min == null || span.max == null) return '—';
    return `${formatTotalSeconds(span.min)} – ${formatTotalSeconds(span.max)}`;
}

export function formatMinSpanMax(
    span: NumericSpan,
    mode: RouteAggregateMode,
    decimals = 0
): string {
    const center = spanCenter(span, mode);
    if (span.min == null || center == null || span.max == null) return '—';
    const fmt = (n: number) => (decimals > 0 ? n.toFixed(decimals) : String(Math.round(n)));
    return `${fmt(span.min)} · ${fmt(center)} · ${fmt(span.max)}`;
}

export function formatSecMinSpanMax(span: NumericSpan, mode: RouteAggregateMode): string {
    const center = spanCenter(span, mode);
    if (span.min == null || center == null || span.max == null) return '—';
    return `${formatTotalSeconds(span.min)} · ${formatTotalSeconds(center)} · ${formatTotalSeconds(span.max)}`;
}
