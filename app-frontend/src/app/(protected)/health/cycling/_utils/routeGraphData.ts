import { intlLocale } from '@/i18n/locale';
import { format, parseISO } from 'date-fns';

import type { DailyLogDto } from '../../_types/health-types';
import { parseDurationSeconds } from '../../_utils/healthListColors';
import { formatDurationHoursMinutes } from './cyclingHelpers';

export type RouteGraphPoint = {
    x: number;
    y: number;
    date: string;
};

export type RouteHistogram = {
    labels: string[];
    counts: number[];
};

export type RouteZoneMix = {
    z1: number;
    z2: number;
    z3: number;
    z4: number;
    z5: number;
};

export type RouteGraphSeries = {
    dates: string[];
    labels: string[];
    movingMin: Array<number | null>;
    totalMin: Array<number | null>;
    stoppedMin: Array<number | null>;
    movingRatioPct: Array<number | null>;
    avgSpeed: Array<number | null>;
    maxSpeed: Array<number | null>;
    avgHr: Array<number | null>;
    maxHr: Array<number | null>;
    caloriesBurned: Array<number | null>;
    caloriesPerMin: Array<number | null>;
    distanceKm: Array<number | null>;
    elevation: Array<number | null>;
    hrZones: {
        z1: Array<number | null>;
        z2: Array<number | null>;
        z3: Array<number | null>;
        z4: Array<number | null>;
        z5: Array<number | null>;
    };
    cumulativeKm: Array<number | null>;
    cumulativeElev: Array<number | null>;
    cumulativeKcal: Array<number | null>;
    monthLabels: string[];
    monthCounts: number[];
    scatter: RouteGraphPoint[];
    histogram: RouteHistogram;
    zoneMixAvg: RouteZoneMix | null;
};

const ZONE_KEYS = ['z1', 'z2', 'z3', 'z4', 'z5'] as const;

function shortRideDate(iso: string): string {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y.slice(2)}`;
}

function toMinutes(sec: number | null): number | null {
    if (sec == null || !Number.isFinite(sec)) return null;
    return Math.round((sec / 60) * 10) / 10;
}

export function minutesToHm(min: number): string {
    return formatDurationHoursMinutes(Math.round(min * 60));
}

export function hasAnyFinite(values: Array<number | null | undefined>): boolean {
    return values.some((v) => v != null && Number.isFinite(v));
}

export type PaddedAxisRange = { min: number; max: number };

/** Tight y-axis around data, with `pad` extra units below min and above max. */
export function paddedAxisRange(
    values: Array<number | null | undefined>,
    pad: number,
    bounds?: { floor?: number; ceil?: number }
): PaddedAxisRange | null {
    const finite = values.filter((v): v is number => v != null && Number.isFinite(v));
    if (finite.length === 0) return null;
    let min = Math.min(...finite) - pad;
    let max = Math.max(...finite) + pad;
    if (bounds?.floor != null) min = Math.max(min, bounds.floor);
    if (bounds?.ceil != null) max = Math.min(max, bounds.ceil);
    if (min >= max) {
        if (bounds?.floor != null && bounds?.ceil != null) {
            return { min: bounds.floor, max: bounds.ceil };
        }
        max = min + Math.max(pad, 1);
    }
    return { min, max };
}

function monthKeysBetween(firstIso: string, lastIso: string): string[] {
    const keys: string[] = [];
    const [fy, fm] = firstIso.split('-').map(Number);
    const [ly, lm] = lastIso.split('-').map(Number);
    let y = fy;
    let m = fm;
    while (y < ly || (y === ly && m <= lm)) {
        keys.push(`${y}-${String(m).padStart(2, '0')}`);
        m += 1;
        if (m > 12) {
            m = 1;
            y += 1;
        }
    }
    return keys;
}

function buildHistogram(values: number[]): RouteHistogram {
    if (values.length < 2) return { labels: [], counts: [] };
    const min = Math.min(...values);
    const max = Math.max(...values);
    if (min === max) {
        return { labels: [minutesToHm(min)], counts: [values.length] };
    }
    const sturges = Math.ceil(Math.log2(values.length) + 1);
    const binCount = Math.max(2, Math.min(8, values.length - 1, sturges));
    const width = (max - min) / binCount;
    const counts = Array.from({ length: binCount }, () => 0);
    for (const v of values) {
        let i = Math.floor((v - min) / width);
        if (i >= binCount) i = binCount - 1;
        counts[i] += 1;
    }
    const labels = counts.map((_, i) => {
        const a = min + i * width;
        const b = i === binCount - 1 ? max : min + (i + 1) * width;
        return `${minutesToHm(a)}–${minutesToHm(b)}`;
    });
    return { labels, counts };
}

function averageZoneMix(rides: DailyLogDto[]): RouteZoneMix | null {
    const sums = { z1: 0, z2: 0, z3: 0, z4: 0, z5: 0 };
    let n = 0;
    for (const log of rides) {
        const zones = log.cycling?.hrZones;
        if (!zones) continue;
        const values = ZONE_KEYS.map((k) => zones[k]);
        if (!values.some((v) => v != null && Number.isFinite(v))) continue;
        n += 1;
        for (const key of ZONE_KEYS) {
            const v = zones[key];
            if (v != null && Number.isFinite(v)) sums[key] += v;
        }
    }
    if (n === 0) return null;
    const means = ZONE_KEYS.map((k) => sums[k] / n);
    const total = means.reduce((s, v) => s + v, 0);
    if (total <= 0) return null;
    return {
        z1: Math.round((means[0] / total) * 1000) / 10,
        z2: Math.round((means[1] / total) * 1000) / 10,
        z3: Math.round((means[2] / total) * 1000) / 10,
        z4: Math.round((means[3] / total) * 1000) / 10,
        z5: Math.round((means[4] / total) * 1000) / 10,
    };
}

export function buildRouteGraphSeries(rides: DailyLogDto[]): RouteGraphSeries {
    const sorted = [...rides].sort((a, b) => a.logDate.localeCompare(b.logDate));
    const dates = sorted.map((l) => l.logDate);
    const labels = dates.map(shortRideDate);

    const movingMin: Array<number | null> = [];
    const totalMin: Array<number | null> = [];
    const stoppedMin: Array<number | null> = [];
    const movingRatioPct: Array<number | null> = [];
    const avgSpeed: Array<number | null> = [];
    const maxSpeed: Array<number | null> = [];
    const avgHr: Array<number | null> = [];
    const maxHr: Array<number | null> = [];
    const caloriesBurned: Array<number | null> = [];
    const caloriesPerMin: Array<number | null> = [];
    const distanceKm: Array<number | null> = [];
    const elevation: Array<number | null> = [];
    const hrZones = {
        z1: [] as Array<number | null>,
        z2: [] as Array<number | null>,
        z3: [] as Array<number | null>,
        z4: [] as Array<number | null>,
        z5: [] as Array<number | null>,
    };
    const cumulativeKm: Array<number | null> = [];
    const cumulativeElev: Array<number | null> = [];
    const cumulativeKcal: Array<number | null> = [];
    const scatter: RouteGraphPoint[] = [];

    let kmRun = 0;
    let elevRun = 0;
    let kcalRun = 0;
    let hasKm = false;
    let hasElev = false;
    let hasKcal = false;

    for (const log of sorted) {
        const c = log.cycling!;
        const movSec = parseDurationSeconds(c.movingTime);
        const totSec = parseDurationSeconds(c.totalTime);
        const mov = toMinutes(movSec);
        const tot = toMinutes(totSec);
        movingMin.push(mov);
        totalMin.push(tot);
        if (mov != null && tot != null) {
            stoppedMin.push(Math.max(0, Math.round((tot - mov) * 10) / 10));
            movingRatioPct.push(tot > 0 ? Math.min(100, Math.round((mov / tot) * 1000) / 10) : null);
        } else {
            stoppedMin.push(null);
            movingRatioPct.push(null);
        }

        avgSpeed.push(c.avgSpeed ?? null);
        maxSpeed.push(c.maxSpeed ?? null);
        avgHr.push(c.avgHr ?? null);
        maxHr.push(c.maxHr ?? null);
        caloriesBurned.push(c.caloriesBurned ?? null);
        caloriesPerMin.push(c.caloriesPerMin ?? null);
        distanceKm.push(c.distanceKm ?? null);
        elevation.push(c.elevationGain ?? null);

        hrZones.z1.push(c.hrZones?.z1 ?? null);
        hrZones.z2.push(c.hrZones?.z2 ?? null);
        hrZones.z3.push(c.hrZones?.z3 ?? null);
        hrZones.z4.push(c.hrZones?.z4 ?? null);
        hrZones.z5.push(c.hrZones?.z5 ?? null);

        if (c.distanceKm != null && Number.isFinite(c.distanceKm)) {
            kmRun += c.distanceKm;
            hasKm = true;
            cumulativeKm.push(Math.round(kmRun * 100) / 100);
        } else {
            cumulativeKm.push(hasKm ? Math.round(kmRun * 100) / 100 : null);
        }
        if (c.elevationGain != null && Number.isFinite(c.elevationGain)) {
            elevRun += c.elevationGain;
            hasElev = true;
            cumulativeElev.push(elevRun);
        } else {
            cumulativeElev.push(hasElev ? elevRun : null);
        }
        if (c.caloriesBurned != null && Number.isFinite(c.caloriesBurned)) {
            kcalRun += c.caloriesBurned;
            hasKcal = true;
            cumulativeKcal.push(kcalRun);
        } else {
            cumulativeKcal.push(hasKcal ? kcalRun : null);
        }

        if (c.avgSpeed != null && c.avgHr != null) {
            scatter.push({ x: c.avgSpeed, y: c.avgHr, date: log.logDate });
        }
    }

    const timed = movingMin.filter((v): v is number => v != null && Number.isFinite(v));
    const first = dates[0];
    const last = dates[dates.length - 1];
    const monthKeys = first && last ? monthKeysBetween(first, last) : [];
    const monthTally = new Map<string, number>();
    for (const iso of dates) {
        const key = iso.slice(0, 7);
        monthTally.set(key, (monthTally.get(key) ?? 0) + 1);
    }

    return {
        dates,
        labels,
        movingMin,
        totalMin,
        stoppedMin,
        movingRatioPct,
        avgSpeed,
        maxSpeed,
        avgHr,
        maxHr,
        caloriesBurned,
        caloriesPerMin,
        distanceKm,
        elevation,
        hrZones,
        cumulativeKm,
        cumulativeElev,
        cumulativeKcal,
        monthLabels: monthKeys.map((key) => new Date(`${key}-01T12:00:00`).toLocaleDateString(intlLocale(), { month: 'short', year: '2-digit' })),
        monthCounts: monthKeys.map((key) => monthTally.get(key) ?? 0),
        scatter,
        histogram: buildHistogram(timed),
        zoneMixAvg: averageZoneMix(sorted),
    };
}

export function timeDeltaMinutes(
    movingMin: Array<number | null>,
    referenceMin: number | null
): Array<number | null> {
    if (referenceMin == null || !Number.isFinite(referenceMin)) {
        return movingMin.map(() => null);
    }
    return movingMin.map((v) =>
        v == null ? null : Math.round((v - referenceMin) * 10) / 10
    );
}
