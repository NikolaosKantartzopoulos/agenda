import { translate as tr } from '@/i18n/translate';

import type { DailyLogDto, FoodEntryBody, FoodEntryDto, FoodEntryNutritionUpdate, LoggedFood, NutritionSection } from '../../_types/health-types';

export type MealJson = Record<string, LoggedFood>;

export type MealTotals = {
    cals: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
};

export function emptyMealTotals(): MealTotals {
    return { cals: 0, carbs: 0, protein: 0, fat: 0, fiber: 0 };
}

export type FoodNutritionPace = 'on-pace' | 'well-below' | 'neutral';

export function foodNutritionPace(
    { kcal, protein, fiber }: FoodEntryBody,
    targets: Pick<MealTotals, 'cals' | 'protein' | 'fiber'> | null,
): FoodNutritionPace {
    if (
        !targets ||
        [targets.cals, targets.protein, targets.fiber].some((value) => !Number.isFinite(value) || value <= 0)
    ) {
        return 'neutral';
    }
    if (
        !Number.isFinite(kcal) ||
        kcal <= 0 ||
        [protein, fiber].some((value) => !Number.isFinite(value) || value < 0)
    ) {
        return 'neutral';
    }

    const calorieShare = kcal / targets.cals;
    const bestNutrientShare = Math.max(protein / targets.protein, fiber / targets.fiber);

    if (bestNutrientShare >= calorieShare) return 'on-pace';
    if (bestNutrientShare < calorieShare / 2) return 'well-below';
    return 'neutral';
}

// The FDA Daily Values are the fallback. The meals UI supplies the user's daily
// settings, and a serving at 20% of that limit or above is flagged as high.
export const foodNutritionFlagRules = [
    {
        key: 'sodiumMilligrams', name: () => tr("Sodium"), label: () => tr("High sodium"),
        icon: '🧂', unit: 'mg', dailyValue: 2300,
    },
    {
        key: 'addedSugarsGrams', name: () => tr("Added sugar"), label: () => tr("High added sugar"),
        icon: '🍬', unit: 'g', dailyValue: 50,
    },
    {
        key: 'saturatedFatGrams', name: () => tr("Saturated fat"), label: () => tr("High saturated fat"),
        icon: '⚠️', unit: 'g', dailyValue: 20,
    },
] as const;

export type FoodNutritionFlagTargets = Partial<Record<(typeof foodNutritionFlagRules)[number]['key'], number>>;

export function foodNutritionFlags(
    details: FoodEntryBody['details'],
    targets?: FoodNutritionFlagTargets,
) {
    return foodNutritionFlagRules.flatMap(({ key, name, label, icon, unit, dailyValue }) => {
        const amount = details?.[key];
        if (amount == null || !Number.isFinite(amount)) return [];
        const dailyShare = amount / (targets?.[key] ?? dailyValue);
        if (dailyShare < 0.2) return [];
        return [{ key, name: name(), label: label(), icon, unit, amount, dailyShare }];
    }).sort((left, right) => right.dailyShare - left.dailyShare);
}

const foodMicronutrientRules = [
    {
        key: 'potassiumMilligrams', icon: 'K',
        label: (percentage: number) => tr("Good source of potassium · {0}% of daily target", [percentage]),
    },
    {
        key: 'calciumMilligrams', icon: 'Ca',
        label: (percentage: number) => tr("Good source of calcium · {0}% of daily target", [percentage]),
    },
    {
        key: 'magnesiumMilligrams', icon: 'Mg',
        label: (percentage: number) => tr("Good source of magnesium · {0}% of daily target", [percentage]),
    },
    {
        key: 'ironMilligrams', icon: '🩸',
        label: (percentage: number) => tr("Good source of iron · {0}% of daily target", [percentage]),
    },
    {
        key: 'vitaminDMicrograms', icon: '☀️',
        label: (percentage: number) => tr("Good source of vitamin D · {0}% of daily target", [percentage]),
    },
] as const;

type FoodMicronutrientTargets = Partial<Record<(typeof foodMicronutrientRules)[number]['key'], number>>;

export function foodMicronutrientSources(details: FoodEntryBody['details'], targets: FoodMicronutrientTargets) {
    return foodMicronutrientRules.flatMap(({ key, icon, label }) => {
        const amount = details?.[key];
        const target = targets[key];
        if (amount == null || !Number.isFinite(amount) || target == null || !Number.isFinite(target) || target <= 0) {
            return [];
        }
        const dailyShare = amount / target;
        if (dailyShare < 0.1) return [];
        return [{ key, icon, label: label(Math.round(dailyShare * 100)), dailyShare }];
    }).sort((left, right) => right.dailyShare - left.dailyShare);
}

export function calculateMealTotals(foods: readonly LoggedFood[]): MealTotals {
    return foods.reduce((totals, { units, food: { body } }) => {
        totals.cals += units * body.kcal;
        totals.carbs += units * body.carbs;
        totals.protein += units * body.protein;
        totals.fat += units * body.fat;
        totals.fiber += units * body.fiber;
        return totals;
    }, emptyMealTotals());
}

export function mealJsonHasEntries(mealJson: MealJson): boolean {
    return Object.keys(mealJson).length > 0;
}

export function nutritionToMealTotals(nutrition: NutritionSection): MealTotals {
    return {
        cals: nutrition.caloriesConsumed,
        carbs: nutrition.carbsGrams,
        protein: nutrition.proteinGrams,
        fat: nutrition.fatGrams,
        fiber: nutrition.fiberGrams ?? 0,
    };
}

export function loggedFoodLabel({ units, food }: LoggedFood): string {
    return `${food.emoji} ${food.title} ×${units}`;
}

export function eatenMealsFromDietDescription(description: string | null | undefined): string[] {
    const quantifiedMeal = /×\s*\d+(?:[.,]\d+)?\s*$/;
    return (description?.trim() ?? '').split(/\s*\|\s*|\n+/).flatMap((segment) => {
        const trimmed = segment.trim();
        if (!trimmed) return [];
        const pieces = trimmed.split(/,(?!\d)\s*/).map((piece) => piece.trim());
        return pieces.every((piece) => quantifiedMeal.test(piece)) ? pieces : [trimmed];
    });
}

export type MealDisplayRow = { key: string; label: string } & (
    { food: FoodEntryDto; units: number } | { food?: undefined; units?: undefined }
);

export function recordedMealRows(foods: readonly LoggedFood[]): MealDisplayRow[] {
    return foods.map((item) => ({ key: item.id, label: loggedFoodLabel(item), food: item.food, units: item.units }));
}

export function dailyLogMealRows(nutrition: NutritionSection): MealDisplayRow[] {
    const occurrences = new Map<string, number>();
    const legacy = eatenMealsFromDietDescription(nutrition.dietDescription).map((label) => {
        const occurrence = (occurrences.get(label) ?? 0) + 1;
        occurrences.set(label, occurrence);
        return { key: `legacy-${occurrence}-${label}`, label };
    });
    const foods = nutrition.loggedFoods ?? [];
    const rows: MealDisplayRow[] = [];
    let legacyIndex = 0;
    recordedMealRows(foods).forEach((row, index) => {
        const before = Math.min(foods[index].legacyRowsBefore ?? legacy.length, legacy.length);
        while (legacyIndex < before) rows.push(legacy[legacyIndex++]);
        rows.push(row);
    });
    return [...rows, ...legacy.slice(legacyIndex)];
}

export type MealMove = { from: string; to: string; side: 'before' | 'after' };

export function moveMealRow<T extends { key: string }>(rows: T[], { from, to, side }: MealMove): T[] {
    const source = rows.findIndex((row) => row.key === from);
    const target = rows.findIndex((row) => row.key === to);
    if (source < 0 || target < 0 || source === target) return rows;
    const insertAt = target + Number(side === 'after') - Number(source < target);
    if (source === insertAt) return rows;
    const next = [...rows];
    const [row] = next.splice(source, 1);
    next.splice(insertAt, 0, row);
    return next;
}

export function reorderDailyLogMeals(log: DailyLogDto, move: MealMove): DailyLogDto {
    const rows = dailyLogMealRows(log.nutrition);
    const reordered = moveMealRow(rows, move);
    return reordered === rows ? log : writeDailyLogMealRows(log, rows, reordered);
}

function writeDailyLogMealRows(log: DailyLogDto, previousRows: MealDisplayRow[], rows: MealDisplayRow[]): DailyLogDto {
    const nutrition = log.nutrition;
    const originalLegacy = previousRows.filter((row) => !row.food);
    const legacy = rows.filter((row) => !row.food);
    const legacyChanged = legacy.length !== originalLegacy.length
        || legacy.some((row, index) => row !== originalLegacy[index]);
    const foods = new Map(nutrition.loggedFoods?.map((food) => [food.id, food]));
    let legacyRowsBefore = 0;
    const loggedFoods = rows.flatMap((row) => {
        const food = foods.get(row.key);
        if (food) return [{ ...food, legacyRowsBefore: legacyRowsBefore === legacy.length ? null : legacyRowsBefore }];
        legacyRowsBefore += 1;
        return [];
    });
    return {
        ...log,
        nutrition: {
            ...nutrition,
            dietDescription: legacyChanged ? legacy.map((row) => row.label).join('\n') : nutrition.dietDescription,
            loggedFoods: nutrition.loggedFoods == null ? nutrition.loggedFoods : loggedFoods,
        },
    };
}

function roundNutrition(value: number): number {
    return Math.round(value * 10) / 10;
}

export function hasUntrackedFood(nutrition: NutritionSection): boolean {
    if (nutrition.dietDescription?.trim()) return true;
    const saved = nutritionToMealTotals(nutrition);
    const tracked = calculateMealTotals(nutrition.loggedFoods ?? []);
    return saved.cals !== Math.round(tracked.cals)
        || Math.abs(saved.carbs - roundNutrition(tracked.carbs)) > 0.001
        || Math.abs(saved.fat - roundNutrition(tracked.fat)) > 0.001
        || Math.abs(saved.protein - roundNutrition(tracked.protein)) > 0.001
        || (nutrition.fiberGrams != null && Math.abs(saved.fiber - roundNutrition(tracked.fiber)) > 0.001);
}

export function recordFood(food: FoodEntryDto, id = crypto.randomUUID()): LoggedFood {
    const details = food.body.details;
    return { id, units: 1, food: { ...food, body: { ...food.body, details: details ? { ...details } : null } } };
}

export function copyMissingLoggedFoodDetails(
    log: DailyLogDto,
    { loggedFoodId, uuid, details }: FoodEntryNutritionUpdate & { loggedFoodId: string },
): DailyLogDto {
    const foods = log.nutrition.loggedFoods ?? [];
    const index = foods.findIndex((item) => item.id === loggedFoodId && item.food.uuid === uuid);
    if (index < 0) return log;

    const item = foods[index];
    const body = item.food.body;
    const nextDetails = { ...body.details };
    let changed = false;
    for (const key of Object.keys(details) as (keyof typeof details)[]) {
        const value = details[key];
        if (nextDetails[key] == null && value != null && Number.isFinite(value) && value >= 0) {
            nextDetails[key] = value;
            changed = true;
        }
    }
    if (!changed) return log;

    const loggedFoods = [...foods];
    loggedFoods[index] = { ...item, food: { ...item.food, body: { ...body, details: nextDetails } } };
    return { ...log, nutrition: { ...log.nutrition, loggedFoods } };
}

function sameFoodSnapshot(left: FoodEntryDto, right: FoodEntryDto): boolean {
    if (left.uuid !== right.uuid || left.title !== right.title || left.emoji !== right.emoji || (left.notes ?? null) !== (right.notes ?? null)) {
        return false;
    }
    const { details: leftDetails, ...leftMacros } = left.body;
    const { details: rightDetails, ...rightMacros } = right.body;
    return (Object.keys(leftMacros) as (keyof typeof leftMacros)[]).every((key) => leftMacros[key] === rightMacros[key])
        && (Object.keys({ ...leftDetails, ...rightDetails }) as (keyof NonNullable<typeof leftDetails>)[])
            .every((key) => (leftDetails?.[key] ?? null) === (rightDetails?.[key] ?? null));
}

export function addLoggedFood(foods: LoggedFood[], addition: LoggedFood): LoggedFood[] {
    const match = foods.find(({ food }) => sameFoodSnapshot(food, addition.food));
    if (!match) return [...foods, addition];
    return foods.map((item) => item.id === match.id
        ? { ...item, units: Number((item.units + addition.units).toPrecision(15)) }
        : item);
}

export function removeLoggedFood(foods: LoggedFood[], id: string): LoggedFood[] {
    return foods.flatMap((item) => {
        if (item.id !== id) return [item];
        return item.units <= 1 ? [] : [{ ...item, units: Number((item.units - 1).toPrecision(15)) }];
    });
}

function updateLoggedFoods(log: DailyLogDto, loggedFoods: LoggedFood[]): DailyLogDto {
    const nutrition = log.nutrition;
    const before = calculateMealTotals(nutrition.loggedFoods ?? []);
    const after = calculateMealTotals(loggedFoods);
    const addDifference = (saved: number, previous: number, next: number) =>
        Math.max(0, roundNutrition(saved + roundNutrition(next) - roundNutrition(previous)));

    return {
        ...log,
        nutrition: {
            ...nutrition,
            caloriesConsumed: Math.max(0, nutrition.caloriesConsumed + Math.round(after.cals) - Math.round(before.cals)),
            fatGrams: addDifference(nutrition.fatGrams, before.fat, after.fat),
            proteinGrams: addDifference(nutrition.proteinGrams, before.protein, after.protein),
            carbsGrams: addDifference(nutrition.carbsGrams, before.carbs, after.carbs),
            fiberGrams: nutrition.fiberGrams == null ? null : addDifference(nutrition.fiberGrams, before.fiber, after.fiber),
            loggedFoods,
        },
    };
}

export function addOneFoodToLog(log: DailyLogDto, item: LoggedFood): DailyLogDto {
    return updateLoggedFoods(log, addLoggedFood(log.nutrition.loggedFoods ?? [], item));
}

export function subtractEatenMealFromLog(log: DailyLogDto, id: string): DailyLogDto {
    const rows = dailyLogMealRows(log.nutrition);
    const meal = rows.find((row) => row.key === id);
    if (!meal) return log;

    if (meal.food) {
        return updateLoggedFoods(log, removeLoggedFood(log.nutrition.loggedFoods ?? [], id));
    }

    return writeDailyLogMealRows(log, rows, rows.filter((row) => row !== meal));
}

export function applyMealJsonToDailyLog(log: DailyLogDto, mealJson: MealJson): DailyLogDto {
    const loggedFoods = Object.values(mealJson).reduce(addLoggedFood, log.nutrition.loggedFoods ?? []);
    return updateLoggedFoods(log, loggedFoods);
}

export function dailyLogFromMealJson(logDate: string, mealJson: MealJson, existing?: DailyLogDto | null): DailyLogDto {
    return applyMealJsonToDailyLog(existing ?? {
        logDate,
        weight: null,
        nutrition: { caloriesConsumed: 0, fatGrams: 0, proteinGrams: 0, carbsGrams: 0, fiberGrams: 0 },
        cycling: null,
    }, mealJson);
}
