export type TeamId = string;
export type Username = string;

export type NutritionSection = {
    caloriesConsumed: number;
    fatGrams: number;
    proteinGrams: number;
    carbsGrams: number;
    fiberGrams?: number | null;
    dietDescription?: string | null;
    loggedFoods?: LoggedFood[] | null;
};

export type HrZonesSection = {
    z1?: number | null;
    z2?: number | null;
    z3?: number | null;
    z4?: number | null;
    z5?: number | null;
};

export type ExerciseSection = {
    caloriesBurned?: number | null;
    avgSpeed?: number | null;
    maxSpeed?: number | null;
    avgHr?: number | null;
    maxHr?: number | null;
    hrZones?: HrZonesSection | null;
    movingTime?: string | null;
    totalTime?: string | null;
    distanceKm?: number | null;
    elevationGain?: number | null;
    caloriesPerMin?: number | null;
    routeDescription?: string | null;
};

export type CyclingSection = ExerciseSection;
export type RunningSection = ExerciseSection;

export type ExerciseKind = 'cycling' | 'running';

export type DailyLogDto = {
    logDate: string;
    version?: number;
    weight?: number | null;
    nutrition: NutritionSection;
    cycling?: CyclingSection | null;
    running?: RunningSection | null;
};

export type MacroRangeDto = {
    id: number;
    rangeName: string;
    minCalories: number;
    maxCalories: number;
    minFat: number;
    maxFat: number;
    minProtein: number;
    maxProtein: number;
    minCarbs: number;
    maxCarbs: number;
    minFiber: number;
    maxFiber: number;
};

export type FoodEntryNutritionDetails = {
    totalSugarsGrams?: number | null;
    addedSugarsGrams?: number | null;
    saturatedFatGrams?: number | null;
    transFatGrams?: number | null;
    monounsaturatedFatGrams?: number | null;
    polyunsaturatedFatGrams?: number | null;
    sodiumMilligrams?: number | null;
    potassiumMilligrams?: number | null;
    calciumMilligrams?: number | null;
    magnesiumMilligrams?: number | null;
    ironMilligrams?: number | null;
    vitaminDMicrograms?: number | null;
};

export type FoodEntryNutritionUpdate = {
    uuid: string;
    details: FoodEntryNutritionDetails;
};

export type FoodEntryBody = {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    details?: FoodEntryNutritionDetails | null;
};

export type FoodEntryDto = {
    uuid: string;
    title: string;
    emoji: string;
    notes?: string | null;
    body: FoodEntryBody;
};

export type LoggedFood = {
    id: string;
    units: number;
    food: FoodEntryDto;
    legacyRowsBefore?: number | null;
};

export type UpsertFoodEntryRequest = {
    title: string;
    emoji: string;
    notes?: string | null;
    body: FoodEntryBody;
};

export type HrZoneBpmLimits = {
    z1MaxBpm: number;
    z2MaxBpm: number;
    z3MaxBpm: number;
    z4MaxBpm: number;
    z5MaxBpm: number;
};

export type DailyNutrientTargets = Partial<Record<
    'sodiumMilligrams' | 'saturatedFatGrams' | 'addedSugarsGrams' | 'fiberGrams' | 'potassiumMilligrams' | 'magnesiumMilligrams',
    number | null
>>;

export type UserTargetsDto = {
    maintenanceCalories: number;
    targetFiberGrams: number;
    active: boolean;
    hrZoneBpm: HrZoneBpmLimits;
    dailyNutrients?: DailyNutrientTargets | null;
};

export type UserTargetsRequest = {
    maintenanceCalories: number;
    targetFiberGrams: number;
    active?: boolean;
    hrZoneBpm?: HrZoneBpmLimits;
    dailyNutrients?: DailyNutrientTargets;
};

export type UpdateMacroRangesRequest = {
    ranges: MacroRangeDto[];
};

export type ApiError = {
    code: string;
    message: string;
};

export function isApiError(v: unknown): v is ApiError {
    return (
        typeof v === 'object' &&
        v !== null &&
        'code' in v &&
        typeof (v as ApiError).code === 'string'
    );
}
