import { translate as tr } from '@/i18n/translate';
import type { MacroRangeDto } from '../_types/health-types';

export type MacroStatus = 'low' | 'ok' | 'high';

export function findCalorieRange(
    calories: number,
    ranges: MacroRangeDto[]
): MacroRangeDto | null {
    const sorted = [...ranges].sort((a, b) => a.minCalories - b.minCalories);
    return (
        sorted.find((r) => calories >= r.minCalories && calories <= r.maxCalories) ?? null
    );
}

export type MacroGramField = 'fat' | 'protein' | 'carbs' | 'fiber';

function macroGramBounds(
    range: MacroRangeDto,
    field: MacroGramField
): { min: number; max: number } {
    switch (field) {
        case 'fat':
            return { min: range.minFat, max: range.maxFat };
        case 'protein':
            return { min: range.minProtein, max: range.maxProtein };
        case 'carbs':
            return { min: range.minCarbs, max: range.maxCarbs };
        case 'fiber':
            return { min: range.minFiber, max: range.maxFiber };
    }
}

/** Tier whose gram band contains this macro value (independent of consumed calories). */
export function findMacroGramTier(
    grams: number,
    ranges: MacroRangeDto[],
    field: MacroGramField
): MacroRangeDto | null {
    const sorted = [...ranges].sort((a, b) => a.minCalories - b.minCalories);
    return (
        sorted.find((r) => {
            const { min, max } = macroGramBounds(r, field);
            return grams >= min && grams <= max;
        }) ?? null
    );
}

export function macroStatus(value: number, min: number, max: number): MacroStatus {
    if (value < min) return 'low';
    if (value > max) return 'high';
    return 'ok';
}

/** Midpoint of the tier band — used as 100% on macro % charts. */
export function macroOptimalTarget(min: number, max: number): number {
    return (min + max) / 2;
}

/** Actual grams as % of the optimal (mid-band) target. */
export function macroPercentOfOptimal(actual: number, min: number, max: number): number {
    const target = macroOptimalTarget(min, max);
    if (target <= 0) return 0;
    return Math.round((actual / target) * 100);
}

export function statusColor(status: MacroStatus): string {
    switch (status) {
        case 'low':
            return '#d32f2f';
        case 'high':
            return '#ed6c02';
        case 'ok':
            return '#2e7d32';
    }
}

export function statusLabel(status: MacroStatus): string {
    switch (status) {
        case 'low':
            return tr("Below range");
        case 'high':
            return tr("Above range");
        case 'ok':
            return tr("In range");
    }
}
