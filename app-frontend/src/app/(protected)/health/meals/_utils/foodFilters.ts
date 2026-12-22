import type { FoodEntryBody } from '../../_types/health-types';
import { foodNutritionFlagRules, foodNutritionFlags, type FoodNutritionFlagTargets } from './mealTotals';

const warningModes = ['all', 'hide', 'only'] as const;
export type WarningMode = typeof warningModes[number];
type WarningKey = typeof foodNutritionFlagRules[number]['key'];

export function foodWarningFilters(mode: WarningMode): Record<WarningKey, WarningMode> {
    return {
        sodiumMilligrams: mode,
        addedSugarsGrams: mode,
        saturatedFatGrams: mode,
    };
}

export type FoodFilters = {
    minCalories: number | null;
    maxCalories: number | null;
    minProtein: number | null;
    minFiber: number | null;
    maxCarbs: number | null;
    maxFat: number | null;
    warnings: Record<WarningKey, WarningMode>;
};

export const defaultFoodFilters: FoodFilters = {
    minCalories: null,
    maxCalories: null,
    minProtein: null,
    minFiber: null,
    maxCarbs: null,
    maxFat: null,
    warnings: foodWarningFilters('all'),
};

export function isFoodFilters(value: unknown): value is FoodFilters {
    if (!value || typeof value !== 'object') return false;
    const stored = value as Record<string, unknown>;
    const warnings = stored.warnings;
    if (!warnings || typeof warnings !== 'object') return false;
    const storedWarnings = warnings as Record<string, unknown>;
    return foodNutritionFlagRules.every(({ key }) => warningModes.some((mode) => mode === storedWarnings[key]))
        && Object.keys(defaultFoodFilters).filter((key) => key !== 'warnings').every((key) => {
            const limit = stored[key];
            return limit === null || (typeof limit === 'number' && Number.isFinite(limit) && limit >= 0);
        });
}

export function hasFoodFilters(filters: FoodFilters) {
    const { warnings, ...limits } = filters;
    return Object.values(limits).some((limit) => limit !== null)
        || Object.values(warnings).some((mode) => mode !== 'all');
}

export function matchesFoodFilters(
    body: FoodEntryBody,
    filters: FoodFilters,
    targets?: FoodNutritionFlagTargets,
) {
    const { minCalories, maxCalories, minProtein, minFiber, maxCarbs, maxFat, warnings } = filters;
    if (
        (minCalories !== null && body.kcal < minCalories)
        || (maxCalories !== null && body.kcal > maxCalories)
        || (minProtein !== null && body.protein < minProtein)
        || (minFiber !== null && body.fiber < minFiber)
        || (maxCarbs !== null && body.carbs > maxCarbs)
        || (maxFat !== null && body.fat > maxFat)
    ) return false;

    if (Object.values(warnings).every((mode) => mode === 'all')) return true;
    const flags = foodNutritionFlags(body.details, targets);
    if (flags.some(({ key }) => warnings[key] === 'hide')) return false;
    return !Object.values(warnings).includes('only') || flags.some(({ key }) => warnings[key] === 'only');
}
