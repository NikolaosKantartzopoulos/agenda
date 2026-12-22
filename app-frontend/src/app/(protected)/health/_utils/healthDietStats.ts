import type { DailyLogDto } from '../_types/health-types';
import { calorieBalance } from './healthColors';
import { dayCaloriesBurned } from './exerciseSection';

function average(values: number[], decimals: number): number | null {
    if (values.length === 0) return null;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const factor = 10 ** decimals;
    return Math.round(mean * factor) / factor;
}

export type HealthDietAggregateStats = {
    logCount: number;
    /** Most recent log date in range that has a weight entry. */
    lastWeight: number | null;
    avgWeight: number | null;
    avgConsumed: number | null;
    avgBurned: number | null;
    avgNet: number | null;
    avgBalance: number | null;
    avgFat: number | null;
    avgProtein: number | null;
    avgCarbs: number | null;
    avgFiber: number | null;
};

function lastWeightInRange(logs: DailyLogDto[]): number | null {
    let latestDate: string | null = null;
    let latestWeight: number | null = null;
    for (const log of logs) {
        if (log.weight == null || !Number.isFinite(log.weight)) continue;
        if (latestDate == null || log.logDate > latestDate) {
            latestDate = log.logDate;
            latestWeight = log.weight;
        }
    }
    return latestWeight;
}

export function computeHealthDietStats(
    logs: DailyLogDto[],
    maintenanceCalories: number
): HealthDietAggregateStats {
    const weights: number[] = [];
    const consumed: number[] = [];
    const burned: number[] = [];
    const nets: number[] = [];
    const balances: number[] = [];
    const fat: number[] = [];
    const protein: number[] = [];
    const carbs: number[] = [];
    const fiber: number[] = [];

    for (const log of logs) {
        const n = log.nutrition;
        const burn = dayCaloriesBurned(log);
        const net = n.caloriesConsumed - burn;

        consumed.push(n.caloriesConsumed);
        burned.push(burn);
        nets.push(net);
        balances.push(calorieBalance(net, maintenanceCalories));
        fat.push(n.fatGrams);
        protein.push(n.proteinGrams);
        carbs.push(n.carbsGrams);
        fiber.push(n.fiberGrams ?? 0);

        if (log.weight != null && Number.isFinite(log.weight)) {
            weights.push(log.weight);
        }
    }

    return {
        logCount: logs.length,
        lastWeight: lastWeightInRange(logs),
        avgWeight: average(weights, 1),
        avgConsumed: average(consumed, 0),
        avgBurned: average(burned, 0),
        avgNet: average(nets, 0),
        avgBalance: average(balances, 0),
        avgFat: average(fat, 1),
        avgProtein: average(protein, 1),
        avgCarbs: average(carbs, 1),
        avgFiber: average(fiber, 1),
    };
}

export function formatDietStatValue(value: number | null, decimals = 0): string {
    if (value == null) return '—';
    return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
}
