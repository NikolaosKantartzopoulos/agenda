import { translate as tr } from '@/i18n/translate';
import type {
    DailyNutrientTargets,
    FoodEntryBody,
    LoggedFood,
    FoodEntryNutritionDetails,
    MacroRangeDto,
    NutritionSection,
    UserTargetsDto,
} from '../_types/health-types';
import { calculateMealTotals, hasUntrackedFood, loggedFoodLabel } from '../meals/_utils/mealTotals';
import { findCalorieRange, macroOptimalTarget } from './macroColor';

type NutrientKey = keyof DailyNutrientTargets;
export type FoodNutrientKey = keyof Omit<FoodEntryBody, 'details'> | keyof FoodEntryNutritionDetails;

export const WHO_HEALTHY_DIET_URL = 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet';
export const EFSA_MAGNESIUM_URL = 'https://www.efsa.europa.eu/en/press/news/150728';

export const dailyNutrientRules = [
    { key: 'sodiumMilligrams', label: () => tr("Sodium"), unit: 'mg', kind: 'limit' },
    { key: 'saturatedFatGrams', label: () => tr("Saturated fat"), unit: 'g', kind: 'limit' },
    { key: 'addedSugarsGrams', label: () => tr("Added sugar"), unit: 'g', kind: 'limit' },
    { key: 'fiberGrams', label: () => tr("Fiber"), unit: 'g', kind: 'minimum' },
    { key: 'potassiumMilligrams', label: () => tr("Potassium"), unit: 'mg', kind: 'minimum' },
    { key: 'magnesiumMilligrams', label: () => tr("Magnesium"), unit: 'mg', kind: 'minimum' },
] as const satisfies readonly {
    key: NutrientKey;
    label: () => string;
    unit: string;
    kind: 'limit' | 'minimum';
}[];

const foodMicronutrientReferenceTargets = {
    calciumMilligrams: 1300,
    ironMilligrams: 18,
    vitaminDMicrograms: 20,
};

const calorieMeter = { key: 'kcal', label: () => tr("Calories"), emoji: '🔥', unit: 'kcal' } as const;
const macroMeters = [
    { key: 'carbs', label: () => tr("Carbs (short)"), emoji: '🍞', unit: 'g' },
    { key: 'protein', label: () => tr("Protein"), emoji: '🥩', unit: 'g' },
    { key: 'fat', label: () => tr("Fat"), emoji: '🥑', unit: 'g' },
    { key: 'fiber', label: () => tr("Dietary fiber"), emoji: '🌾', unit: 'g' },
] as const;
const micronutrientMeters = [
    { key: 'calciumMilligrams', label: () => tr("Calcium"), emoji: '🦴', unit: 'mg' },
    { key: 'vitaminDMicrograms', label: () => tr("Vitamin D"), emoji: '☀️', unit: 'µg' },
    { key: 'potassiumMilligrams', label: () => tr("Potassium"), emoji: '🍌', unit: 'mg' },
    { key: 'magnesiumMilligrams', label: () => tr("Magnesium"), emoji: '🌰', unit: 'mg' },
    { key: 'sodiumMilligrams', label: () => tr("Sodium"), emoji: '🧂', unit: 'mg' },
] as const;

export const nutritionMeterGroups = [[calorieMeter], macroMeters, micronutrientMeters] as const;
export type NutritionMeterDefinition = (typeof nutritionMeterGroups)[number][number];
export type NutritionMeterKey = NutritionMeterDefinition['key'];
export type NutritionMeterTargets = Record<NutritionMeterKey, number>;

export function isNutritionMeterKey(key: FoodNutrientKey): key is NutritionMeterKey {
    return nutritionMeterGroups.some((group) => group.some((meter) => meter.key === key));
}

export type WhoDefaultProfile = {
    sex: 'male' | 'female';
    decade: 20 | 30 | 40 | 50 | 60 | 70 | 80;
};

export function whoDailyNutrientDefaults(
    maintenanceCalories: number,
    profile?: WhoDefaultProfile | null,
): Record<NutrientKey, number> {
    const calories = Number.isFinite(maintenanceCalories) && maintenanceCalories > 0 ? maintenanceCalories : 2500;
    const olderAdult = profile != null && profile.decade >= 50;
    return {
        sodiumMilligrams: 2000,
        saturatedFatGrams: Math.round(calories / 9) / 10,
        addedSugarsGrams: Math.round(calories / 4) / 10,
        fiberGrams: !profile
            ? 25
            : profile.sex === 'male'
              ? olderAdult ? 30 : 38
              : olderAdult ? 21 : 25,
        // WHO's potassium recommendation is an adult population target. When a
        // profile is selected, use the age/sex-specific NIH/NASEM adequate intake.
        potassiumMilligrams: profile ? (profile.sex === 'male' ? 3400 : 2600) : 3510,
        // EFSA adequate intakes for adults. Use the male reference until a profile is selected.
        magnesiumMilligrams: profile?.sex === 'female' ? 300 : 350,
    };
}

export function dailyNutrientColor(
    amount: number,
    target: number,
    kind: 'limit' | 'minimum',
): 'error' | 'warning' | 'success' | 'info' | null {
    if (!Number.isFinite(amount) || !Number.isFinite(target) || target <= 0 || amount < target * 0.8) return null;
    if (kind === 'limit') return amount > target ? 'error' : 'warning';
    return amount >= target ? 'success' : 'info';
}

export function mealNutritionTargets(
    maintenanceCalories: number,
    targetFiberGrams: number,
    macroRanges: MacroRangeDto[],
    userTargets: UserTargetsDto | null | undefined,
) {
    const range = findCalorieRange(maintenanceCalories, macroRanges);
    const mealTargets = {
        cals: maintenanceCalories,
        carbs: range ? macroOptimalTarget(range.minCarbs, range.maxCarbs) : 0,
        protein: range ? macroOptimalTarget(range.minProtein, range.maxProtein) : 0,
        fat: range ? macroOptimalTarget(range.minFat, range.maxFat) : 0,
        fiber: userTargets?.dailyNutrients?.fiberGrams ?? targetFiberGrams,
    };
    const defaults = whoDailyNutrientDefaults(maintenanceCalories);
    const configured = userTargets?.dailyNutrients;
    const warningTargets = {
        sodiumMilligrams: configured?.sodiumMilligrams ?? defaults.sodiumMilligrams,
        saturatedFatGrams: configured?.saturatedFatGrams ?? defaults.saturatedFatGrams,
        addedSugarsGrams: configured?.addedSugarsGrams ?? defaults.addedSugarsGrams,
    };
    const dailyTargets = {
        kcal: userTargets?.maintenanceCalories || maintenanceCalories || 2000,
        carbs: mealTargets.carbs > 0 ? mealTargets.carbs : 275,
        fat: mealTargets.fat > 0 ? mealTargets.fat : 78,
        protein: mealTargets.protein > 0 ? mealTargets.protein : 50,
        fiber: mealTargets.fiber,
        ...warningTargets,
        potassiumMilligrams: configured?.potassiumMilligrams ?? defaults.potassiumMilligrams,
        ...foodMicronutrientReferenceTargets,
        magnesiumMilligrams: configured?.magnesiumMilligrams ?? defaults.magnesiumMilligrams,
    };
    const calorieTargets = userTargets ? {
        cals: userTargets.maintenanceCalories,
        protein: mealTargets.protein,
        fiber: mealTargets.fiber,
    } : null;

    const meterTargets: NutritionMeterTargets = {
        ...dailyTargets,
        kcal: mealTargets.cals,
        carbs: mealTargets.carbs,
        protein: mealTargets.protein,
        fat: mealTargets.fat,
    };

    return { mealTargets, calorieTargets, dailyTargets, warningTargets, meterTargets };
}

export function foodNutrientAmount(body: FoodEntryBody, units: number, key: FoodNutrientKey): number | null {
    const value = key === 'kcal' || key === 'carbs' || key === 'protein' || key === 'fat' || key === 'fiber'
        ? body[key]
        : body.details?.[key];
    if (value == null || !Number.isFinite(value) || value < 0) return null;
    return value * units;
}

export function dailyFoodContributions(nutrition: NutritionSection, key: FoodNutrientKey, target: number | null) {
    let partial = hasUntrackedFood(nutrition);
    const hasTarget = target != null && Number.isFinite(target) && target > 0;
    const rows = (nutrition.loggedFoods ?? []).flatMap((item) => {
        const amount = foodNutrientAmount(item.food.body, item.units, key);
        if (amount == null) {
            partial = true;
            return [];
        }
        if (amount === 0) return [];
        return [{
            id: item.id,
            title: item.food.title,
            label: loggedFoodLabel(item),
            amount,
            percent: hasTarget ? amount / target * 100 : null,
        }];
    }).sort((left, right) => right.amount - left.amount);

    return { rows, partial };
}

export function foodContributionSegments(
    rows: ReturnType<typeof dailyFoodContributions>['rows'],
    maxPercent: number,
) {
    let remaining = maxPercent;
    return rows.flatMap(({ id, title, percent }) => {
        if (percent == null || remaining <= 0) return [];
        const visiblePercent = Math.min(percent, remaining);
        remaining -= visiblePercent;
        return [{ id, title, visiblePercent }];
    });
}

function sumFoodNutrient(
    servings: readonly LoggedFood[],
    key: keyof FoodEntryNutritionDetails,
    partial: boolean,
) {
    let amount: number | null = null;
    for (const serving of servings) {
        const value = foodNutrientAmount(serving.food.body, serving.units, key);
        if (value == null) {
            partial = true;
        } else {
            amount = (amount ?? 0) + value;
        }
    }
    return { amount, partial };
}

export function dailyNutritionMeterAmounts(nutrition: NutritionSection) {
    const servings = nutrition.loggedFoods ?? [];
    const partial = hasUntrackedFood(nutrition);
    return {
        kcal: { amount: nutrition.caloriesConsumed },
        carbs: { amount: nutrition.carbsGrams },
        protein: { amount: nutrition.proteinGrams },
        fat: { amount: nutrition.fatGrams },
        fiber: dailyFiberAmount(nutrition),
        calciumMilligrams: sumFoodNutrient(servings, 'calciumMilligrams', partial),
        vitaminDMicrograms: sumFoodNutrient(servings, 'vitaminDMicrograms', partial),
        potassiumMilligrams: sumFoodNutrient(servings, 'potassiumMilligrams', partial),
        magnesiumMilligrams: sumFoodNutrient(servings, 'magnesiumMilligrams', partial),
        sodiumMilligrams: sumFoodNutrient(servings, 'sodiumMilligrams', partial),
    };
}

export function dailyFiberAmount(nutrition: NutritionSection) {
    const servings = nutrition.loggedFoods ?? [];
    return {
        amount: nutrition.fiberGrams ?? (servings.length ? calculateMealTotals(servings).fiber : null),
        partial: nutrition.fiberGrams == null && (nutrition.caloriesConsumed > 0 || servings.length > 0 || hasUntrackedFood(nutrition)),
    };
}

export function dailyNutrientAmounts(nutrition: NutritionSection) {
    const servings = nutrition.loggedFoods ?? [];
    const partial = hasUntrackedFood(nutrition);
    return dailyNutrientRules.map((rule) => ({
        ...rule,
        ...(rule.key === 'fiberGrams' ? dailyFiberAmount(nutrition) : sumFoodNutrient(servings, rule.key, partial)),
    }));
}

export function dailyFoodsWithMissingNutrients(nutrition: NutritionSection) {
    return (nutrition.loggedFoods ?? []).flatMap((item) => {
        const missing = dailyNutrientRules.filter(({ key }) => {
            if (key === 'fiberGrams' && nutrition.fiberGrams != null) return false;
            return foodNutrientAmount(item.food.body, item.units, key === 'fiberGrams' ? 'fiber' : key) == null;
        });
        return missing.length ? [{ item, missing }] : [];
    });
}
