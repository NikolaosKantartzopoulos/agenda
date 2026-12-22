import type { DailyLogDto } from '../../_types/health-types';
import { parseDurationSeconds } from '../../_utils/healthListColors';
import { normalizeRouteKey } from './routeColors';

export function hasCyclingData(log: DailyLogDto): boolean {
    const c = log.running;
    if (!c) return false;
    return (
        (c.caloriesBurned ?? 0) > 0 ||
        c.distanceKm != null ||
        c.movingTime != null ||
        c.totalTime != null ||
        normalizeRouteKey(c.routeDescription) != null
    );
}

export function formatTotalSeconds(totalSec: number): string {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.floor(totalSec % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationHoursMinutes(totalSec: number): string {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export type CyclingAggregateStats = {
    rideCount: number;
    totalCalories: number;
    totalKm: number;
    totalElevation: number;
    totalMovingSec: number;
    totalRideSec: number;
    avgSpeedWeighted: number | null;
    avgHrWeighted: number | null;
    avgCalPerMin: number | null;
};

export function computeCyclingStats(rides: DailyLogDto[]): CyclingAggregateStats {
    let totalCalories = 0;
    let totalKm = 0;
    let totalElevation = 0;
    let totalMovingSec = 0;
    let totalRideSec = 0;
    let speedSum = 0;
    let speedWeight = 0;
    let hrSum = 0;
    let hrWeight = 0;
    let calMinSum = 0;
    let calMinCount = 0;

    for (const log of rides) {
        const c = log.running;
        if (!c) continue;

        totalCalories += c.caloriesBurned ?? 0;
        if (c.distanceKm != null) totalKm += c.distanceKm;
        if (c.elevationGain != null) totalElevation += c.elevationGain;

        const mov = parseDurationSeconds(c.movingTime);
        if (mov != null) totalMovingSec += mov;
        const tot = parseDurationSeconds(c.totalTime);
        if (tot != null) totalRideSec += tot;

        if (c.avgSpeed != null && c.distanceKm != null && c.distanceKm > 0) {
            speedSum += c.avgSpeed * c.distanceKm;
            speedWeight += c.distanceKm;
        }
        if (c.avgHr != null && mov != null && mov > 0) {
            hrSum += c.avgHr * mov;
            hrWeight += mov;
        }
        if (c.caloriesPerMin != null) {
            calMinSum += c.caloriesPerMin;
            calMinCount += 1;
        }
    }

    return {
        rideCount: rides.length,
        totalCalories,
        totalKm: Math.round(totalKm * 100) / 100,
        totalElevation,
        totalMovingSec,
        totalRideSec,
        avgSpeedWeighted: speedWeight > 0 ? Math.round((speedSum / speedWeight) * 10) / 10 : null,
        avgHrWeighted: hrWeight > 0 ? Math.round(hrSum / hrWeight) : null,
        avgCalPerMin: calMinCount > 0 ? Math.round((calMinSum / calMinCount) * 100) / 100 : null,
    };
}
