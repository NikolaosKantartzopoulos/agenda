import type { DailyLogDto, ExerciseKind } from '../_types/health-types';
import { exerciseSection } from './exerciseSection';
import type { CellStyle } from './healthColors';
import { emptyMetricCellStyle, HEALTH_CELL, isEmptyMetricValue } from './healthColors';
import { HR_ZONE_COLORS } from './hrZoneColors';

function clamp01(t: number): number {
    return Math.max(0, Math.min(1, t));
}

function parseHex(hex: string): [number, number, number] {
    const h = hex.replace('#', '');
    return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16),
    ];
}

function toHex(r: number, g: number, b: number): string {
    return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
}

export function lerpHex(a: string, b: string, t: number): string {
    const ta = clamp01(t);
    const [r1, g1, b1] = parseHex(a);
    const [r2, g2, b2] = parseHex(b);
    return toHex(r1 + (r2 - r1) * ta, g1 + (g2 - g1) * ta, b1 + (b2 - b1) * ta);
}

function comparativeRangeCellStyle(t: number): CellStyle {
    const normalized = clamp01(t);
    const bg =
        normalized < 0.5
            ? lerpHex('#ef9a9a', '#fff176', normalized * 2)
            : lerpHex('#fff176', '#81c784', (normalized - 0.5) * 2);
    const color =
        normalized < 0.35 ? '#7f0000' : normalized > 0.65 ? '#0b4d16' : '#6d4c00';
    return { bgcolor: bg, color };
}

/** Zone % cell ranked within its column: lowest green → midpoint yellow → highest red. */
export function zonePercentCellStyle(
    percent: number | null | undefined,
    range: { min: number; max: number }
): CellStyle {
    if (percent == null || !Number.isFinite(percent)) return emptyMetricCellStyle();
    if (range.max === range.min) return comparativeRangeCellStyle(0.5);
    const t = clamp01((percent - range.min) / (range.max - range.min));
    return comparativeRangeCellStyle(1 - t);
}

/**
 * Avg weight stat on /health: green when the latest weigh-in is below the period average
 * (recent progress), otherwise rank the average against other entries in the range.
 */
export function avgWeightStatColorStyle(
    avgWeight: number | null | undefined,
    lastWeight: number | null | undefined,
    min: number,
    max: number
): CellStyle {
    if (isEmptyMetricValue(avgWeight ?? null)) return emptyMetricCellStyle();
    if (
        lastWeight != null &&
        Number.isFinite(lastWeight) &&
        avgWeight != null &&
        lastWeight < avgWeight
    ) {
        return { bgcolor: '#c8e6c9', color: '#1b5e20' };
    }
    return comparativeCellStyle(avgWeight, min, max, true);
}

/** Rank vs other rows: higher value → greener (when higherIsBetter). */
export function comparativeCellStyle(
    value: number | null | undefined,
    min: number,
    max: number,
    higherIsBetter = true
): CellStyle {
    if (isEmptyMetricValue(value ?? null)) return emptyMetricCellStyle();
    const v = value as number;
    if (max === min) return { bgcolor: '#c8e6c9', color: '#1b5e20' };
    let t = (v - min) / (max - min);
    if (!higherIsBetter) t = 1 - t;
    t = clamp01(t);
    return comparativeRangeCellStyle(t);
}

export function computeMedian(values: number[]): number | null {
    if (values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    }
    return sorted[mid];
}

/** Median absolute deviation — robust spread for outlier-resistant coloring. */
export function computeMad(values: number[], median: number): number {
    if (values.length === 0) return 0;
    const deviations = values.map((v) => Math.abs(v - median));
    return computeMedian(deviations) ?? 0;
}

export type MetricSpread = {
    min: number;
    max: number;
    median: number;
    mad: number;
};

function metricSpread(values: number[]): MetricSpread {
    if (values.length === 0) {
        return { min: 0, max: 0, median: 0, mad: 1 };
    }
    const min = Math.min(...values);
    const max = Math.max(...values);
    const median = computeMedian(values) ?? (min + max) / 2;
    let mad = computeMad(values, median);
    if (mad <= 0) {
        mad = (max - min) / 2 || Math.max(Math.abs(median) * 0.1, 1);
    }
    return { min, max, median, mad };
}

/**
 * Color vs median: below median → red, at/above → greener (when higherIsBetter).
 * Uses 1×MAD as full scale for clear visual separation while remaining outlier-resistant.
 */
export function medianComparativeCellStyle(
    value: number | null | undefined,
    median: number,
    mad: number,
    higherIsBetter = true
): CellStyle {
    if (isEmptyMetricValue(value ?? null)) return emptyMetricCellStyle();
    const spread = Math.max(mad, 1e-6);
    let t = (value! - median) / spread;
    t = Math.max(-1, Math.min(1, t));
    if (!higherIsBetter) t = -t;
    const normalized = clamp01((t + 1) / 2);
    return comparativeRangeCellStyle(normalized);
}

/** Map BPM to zone palette (Z1→Z5 colors) using min/max across the list. */
export function hrBpmCellStyle(
    bpm: number | null | undefined,
    minBpm: number,
    maxBpm: number
): CellStyle {
    if (isEmptyMetricValue(bpm ?? null)) return emptyMetricCellStyle();
    const v = bpm as number;
    if (maxBpm === minBpm) {
        return { bgcolor: HR_ZONE_COLORS[2], color: '#212121' };
    }
    const t = clamp01((v - minBpm) / (maxBpm - minBpm));
    const scaled = t * (HR_ZONE_COLORS.length - 1);
    const lo = Math.floor(scaled);
    const hi = Math.min(lo + 1, HR_ZONE_COLORS.length - 1);
    const frac = scaled - lo;
    const bg = lerpHex(HR_ZONE_COLORS[lo], HR_ZONE_COLORS[hi], frac);
    return { bgcolor: bg, color: lo >= 3 ? '#fff' : '#212121' };
}

export function parseDurationSeconds(value: string | null | undefined): number | null {
    if (!value) return null;
    const parts = value.trim().split(':').map(Number);
    if (parts.some((p) => !Number.isFinite(p))) return null;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return null;
}

export type HealthListStats = {
    weight: { min: number; max: number };
    avgSpeed: { min: number; max: number };
    maxSpeed: { min: number; max: number };
    avgHr: { min: number; max: number };
    maxHr: { min: number; max: number };
    movingSec: MetricSpread;
    totalSec: MetricSpread;
    distanceKm: MetricSpread;
    elevation: MetricSpread;
    caloriesBurned: MetricSpread;
    caloriesPerMin: MetricSpread;
    hrZones: {
        z1: { min: number; max: number };
        z2: { min: number; max: number };
        z3: { min: number; max: number };
        z4: { min: number; max: number };
        z5: { min: number; max: number };
    };
};

function bounds(values: number[]): { min: number; max: number } {
    if (values.length === 0) return { min: 0, max: 0 };
    return { min: Math.min(...values), max: Math.max(...values) };
}

export function computeHealthListStats(
    logs: DailyLogDto[],
    exercise: ExerciseKind = 'cycling'
): HealthListStats {
    const weights: number[] = [];
    const avgSpeeds: number[] = [];
    const maxSpeeds: number[] = [];
    const avgHrs: number[] = [];
    const maxHrs: number[] = [];
    const moving: number[] = [];
    const total: number[] = [];
    const distances: number[] = [];
    const elevations: number[] = [];
    const caloriesBurned: number[] = [];
    const calMin: number[] = [];
    const zone1: number[] = [];
    const zone2: number[] = [];
    const zone3: number[] = [];
    const zone4: number[] = [];
    const zone5: number[] = [];

    for (const log of logs) {
        const c = exerciseSection(log, exercise);
        if (log.weight != null) weights.push(log.weight);
        if (c?.avgSpeed != null) avgSpeeds.push(c.avgSpeed);
        if (c?.maxSpeed != null) maxSpeeds.push(c.maxSpeed);
        if (c?.avgHr != null) avgHrs.push(c.avgHr);
        if (c?.maxHr != null) maxHrs.push(c.maxHr);
        const mov = parseDurationSeconds(c?.movingTime);
        if (mov != null) moving.push(mov);
        const tot = parseDurationSeconds(c?.totalTime);
        if (tot != null) total.push(tot);
        if (c?.distanceKm != null) distances.push(c.distanceKm);
        if (c?.elevationGain != null) elevations.push(c.elevationGain);
        if (c?.caloriesBurned != null) caloriesBurned.push(c.caloriesBurned);
        if (c?.caloriesPerMin != null) calMin.push(c.caloriesPerMin);
        if (c?.hrZones?.z1 != null) zone1.push(c.hrZones.z1);
        if (c?.hrZones?.z2 != null) zone2.push(c.hrZones.z2);
        if (c?.hrZones?.z3 != null) zone3.push(c.hrZones.z3);
        if (c?.hrZones?.z4 != null) zone4.push(c.hrZones.z4);
        if (c?.hrZones?.z5 != null) zone5.push(c.hrZones.z5);
    }

    return {
        weight: bounds(weights),
        avgSpeed: bounds(avgSpeeds),
        maxSpeed: bounds(maxSpeeds),
        avgHr: bounds(avgHrs),
        maxHr: bounds(maxHrs),
        movingSec: metricSpread(moving),
        totalSec: metricSpread(total),
        distanceKm: metricSpread(distances),
        elevation: metricSpread(elevations),
        caloriesBurned: metricSpread(caloriesBurned),
        caloriesPerMin: metricSpread(calMin),
        hrZones: {
            z1: bounds(zone1),
            z2: bounds(zone2),
            z3: bounds(zone3),
            z4: bounds(zone4),
            z5: bounds(zone5),
        },
    };
}
