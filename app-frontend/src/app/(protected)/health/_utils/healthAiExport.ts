import { translate as tr } from '@/i18n/translate';
import { LLM_RESPONSE_CODE_BLOCK_INSTRUCTION } from '@/lib/llmOutput';
import { hasUntrackedFood, loggedFoodLabel } from '../meals/_utils/mealTotals';
import type { CyclingAggregateStats } from '../cycling/_utils/cyclingHelpers';
import type {
    DailyLogDto,
    HrZoneBpmLimits,
    LoggedFood,
    MacroRangeDto,
    UserTargetsDto,
} from '../_types/health-types';

export type HealthExportSettings = {
    targets: {
        maintenanceCalories: number;
        targetFiberGrams: number;
        active: boolean;
    };
    hrZoneBpm: HrZoneBpmLimits;
    macroRanges: MacroRangeDto[];
};

export function buildHealthExportSettings(
    userTargets: UserTargetsDto,
    macroRanges: MacroRangeDto[]
): HealthExportSettings {
    return {
        targets: {
            maintenanceCalories: userTargets.maintenanceCalories,
            targetFiberGrams: userTargets.targetFiberGrams,
            active: userTargets.active,
        },
        hrZoneBpm: userTargets.hrZoneBpm,
        macroRanges,
    };
}

/** Column keys for one daily log row (nutrition + cycling). */
export const HEALTH_DAY_COLS = [
    'd',
    'w',
    'inCal',
    'fat',
    'pr',
    'cb',
    'fib',
    'diet',
    'burn',
    'avgSp',
    'maxSp',
    'avgHr',
    'maxHr',
    'hz1',
    'hz2',
    'hz3',
    'hz4',
    'hz5',
    'movT',
    'totT',
    'distKm',
    'elev',
    'calMin',
    'route',
    'runBurn',
    'runAvgSp',
    'runMaxSp',
    'runAvgHr',
    'runMaxHr',
    'runHz1',
    'runHz2',
    'runHz3',
    'runHz4',
    'runHz5',
    'runMovT',
    'runTotT',
    'runDistKm',
    'runElev',
    'runCalMin',
    'runRoute',
] as const;

export const MACRO_RANGE_COLS = [
    'id',
    'name',
    'minCal',
    'maxCal',
    'minFat',
    'maxFat',
    'minPr',
    'maxPr',
    'minCb',
    'maxCb',
    'minFib',
    'maxFib',
] as const;

export const CYCLING_SUMMARY_COLS = [
    'rides',
    'totBurn',
    'totKm',
    'totElev',
    'movSec',
    'rideSec',
    'avgSp',
    'avgHr',
    'avgCalMin',
] as const;

const LEGEND_SETTINGS = {
    get maintCal() { return tr("maintenance calories target"); },
    get fiberTgt() { return tr("daily fiber target (g)"); },
    get active() { return tr("targets profile active"); },
    get hrZMax() { return tr("HR zone max BPM thresholds [z1,z2,z3,z4,z5]"); },
    get macroRanges() { return tr("calorie-tier macro bands (cols + rows)"); },
} as const;

const LEGEND_MACRO_RANGE_COLS: Record<(typeof MACRO_RANGE_COLS)[number], string> = {
    get id() { return tr("macro range id"); },
    get name() { return tr("tier name"); },
    get minCal() { return tr("min calories"); },
    get maxCal() { return tr("max calories"); },
    get minFat() { return tr("min fat (g)"); },
    get maxFat() { return tr("max fat (g)"); },
    get minPr() { return tr("min protein (g)"); },
    get maxPr() { return tr("max protein (g)"); },
    get minCb() { return tr("min carbs (g)"); },
    get maxCb() { return tr("max carbs (g)"); },
    get minFib() { return tr("min fiber (g)"); },
    get maxFib() { return tr("max fiber (g)"); },
};

const LEGEND_DAY_COLS: Record<(typeof HEALTH_DAY_COLS)[number], string> = {
    get d() { return tr("log date (yyyy-MM-dd)"); },
    w: 'weight (kg)',
    get inCal() { return tr("calories consumed"); },
    fat: 'fat (g)',
    pr: 'protein (g)',
    cb: 'carbs (g)',
    fib: 'fiber (g)',
    get diet() { return tr("diet description text"); },
    get burn() { return tr("cycling calories burned"); },
    get avgSp() { return tr("cycling avg speed"); },
    get maxSp() { return tr("cycling max speed"); },
    get avgHr() { return tr("cycling avg heart rate"); },
    get maxHr() { return tr("cycling max heart rate"); },
    get hz1() { return tr("cycling HR zone 1 minutes"); },
    get hz2() { return tr("cycling HR zone 2 minutes"); },
    get hz3() { return tr("cycling HR zone 3 minutes"); },
    get hz4() { return tr("cycling HR zone 4 minutes"); },
    get hz5() { return tr("cycling HR zone 5 minutes"); },
    get movT() { return tr("cycling moving time (HH:MM:SS)"); },
    get totT() { return tr("cycling total time (HH:MM:SS)"); },
    get distKm() { return tr("cycling distance (km)"); },
    get elev() { return tr("cycling elevation gain (m)"); },
    get calMin() { return tr("cycling calories per minute"); },
    get route() { return tr("cycling route description"); },
    get runBurn() { return tr("running calories burned"); },
    get runAvgSp() { return tr("running avg speed"); },
    get runMaxSp() { return tr("running max speed"); },
    get runAvgHr() { return tr("running avg heart rate"); },
    get runMaxHr() { return tr("running max heart rate"); },
    get runHz1() { return tr("running HR zone 1 percent"); },
    get runHz2() { return tr("running HR zone 2 percent"); },
    get runHz3() { return tr("running HR zone 3 percent"); },
    get runHz4() { return tr("running HR zone 4 percent"); },
    get runHz5() { return tr("running HR zone 5 percent"); },
    get runMovT() { return tr("running moving time (HH:MM:SS)"); },
    get runTotT() { return tr("running total time (HH:MM:SS)"); },
    get runDistKm() { return tr("running distance (km)"); },
    get runElev() { return tr("running elevation gain (m)"); },
    get runCalMin() { return tr("running calories per minute"); },
    get runRoute() { return tr("running route description"); },
};

const LEGEND_SUMMARY_COLS: Record<(typeof CYCLING_SUMMARY_COLS)[number], string> = {
    get rides() { return tr("ride count in range"); },
    get totBurn() { return tr("total calories burned"); },
    get totKm() { return tr("total distance (km)"); },
    get totElev() { return tr("total elevation (m)"); },
    get movSec() { return tr("total moving time (seconds)"); },
    get rideSec() { return tr("total ride time (seconds)"); },
    get avgSp() { return tr("distance-weighted avg speed"); },
    get avgHr() { return tr("moving-time-weighted avg HR"); },
    get avgCalMin() { return tr("average calories per minute"); },
};

function macroRangeToRow(r: MacroRangeDto): (number | string)[] {
    return [
        r.id,
        r.rangeName,
        r.minCalories,
        r.maxCalories,
        r.minFat,
        r.maxFat,
        r.minProtein,
        r.maxProtein,
        r.minCarbs,
        r.maxCarbs,
        r.minFiber,
        r.maxFiber,
    ];
}

function compactSettings(settings: HealthExportSettings) {
    const { targets, hrZoneBpm, macroRanges } = settings;
    return {
        maintCal: targets.maintenanceCalories,
        fiberTgt: targets.targetFiberGrams,
        active: targets.active,
        hrZMax: [
            hrZoneBpm.z1MaxBpm,
            hrZoneBpm.z2MaxBpm,
            hrZoneBpm.z3MaxBpm,
            hrZoneBpm.z4MaxBpm,
            hrZoneBpm.z5MaxBpm,
        ],
        macroRanges: {
            cols: [...MACRO_RANGE_COLS],
            rows: macroRanges.map(macroRangeToRow),
        },
    };
}

function sectionCells(
    section: DailyLogDto['cycling']
): (string | number | null)[] {
    const z = section?.hrZones;
    return [
        section?.caloriesBurned ?? null,
        section?.avgSpeed ?? null,
        section?.maxSpeed ?? null,
        section?.avgHr ?? null,
        section?.maxHr ?? null,
        z?.z1 ?? null,
        z?.z2 ?? null,
        z?.z3 ?? null,
        z?.z4 ?? null,
        z?.z5 ?? null,
        section?.movingTime ?? null,
        section?.totalTime ?? null,
        section?.distanceKm ?? null,
        section?.elevationGain ?? null,
        section?.caloriesPerMin ?? null,
        section?.routeDescription ?? null,
    ];
}

export function logToDayRow(log: DailyLogDto): (string | number | null)[] {
    const n = log.nutrition;
    return [
        log.logDate,
        log.weight ?? null,
        n.caloriesConsumed,
        n.fatGrams,
        n.proteinGrams,
        n.carbsGrams,
        n.fiberGrams ?? null,
        [n.dietDescription, ...(n.loggedFoods ?? []).map(loggedFoodLabel)].filter(Boolean).join(' | ') || null,
        ...sectionCells(log.cycling),
        ...sectionCells(log.running),
    ];
}

function summaryToRow(summary: CyclingAggregateStats): (number | null)[] {
    return [
        summary.rideCount,
        summary.totalCalories,
        summary.totalKm,
        summary.totalElevation,
        summary.totalMovingSec,
        summary.totalRideSec,
        summary.avgSpeedWeighted,
        summary.avgHrWeighted,
        summary.avgCalPerMin,
    ];
}

export type HealthLogsAiExport = {
    instructions: string;
    legend: {
        settings: typeof LEGEND_SETTINGS;
        macroRangeCols: typeof LEGEND_MACRO_RANGE_COLS;
        dayCols: typeof LEGEND_DAY_COLS;
    };
    settings: ReturnType<typeof compactSettings>;
    range: [string, string];
    dayCols: readonly string[];
    days: (string | number | null)[][];
    recordedFoodNutrition: Record<string, { hasUntrackedFood: boolean; foods: LoggedFood[] }>;
};

export type CyclingAiExport = HealthLogsAiExport & {
    legend: HealthLogsAiExport['legend'] & {
        summaryCols: typeof LEGEND_SUMMARY_COLS;
    };
    summaryCols: readonly string[];
    summary: (number | null)[];
};

export function buildHealthLogsAiExport(
    logs: DailyLogDto[],
    from: string,
    to: string,
    settings: HealthExportSettings
): HealthLogsAiExport {
    return {
        instructions: LLM_RESPONSE_CODE_BLOCK_INSTRUCTION,
        legend: {
            settings: LEGEND_SETTINGS,
            macroRangeCols: LEGEND_MACRO_RANGE_COLS,
            dayCols: LEGEND_DAY_COLS,
        },
        settings: compactSettings(settings),
        range: [from, to],
        dayCols: [...HEALTH_DAY_COLS],
        days: logs.map(logToDayRow),
        recordedFoodNutrition: Object.fromEntries(logs.map(({ logDate, nutrition }) => [
            logDate,
            { hasUntrackedFood: hasUntrackedFood(nutrition), foods: nutrition.loggedFoods ?? [] },
        ])),
    };
}

export function buildCyclingAiExport(
    rides: DailyLogDto[],
    from: string,
    to: string,
    settings: HealthExportSettings,
    summary: CyclingAggregateStats
): CyclingAiExport {
    return {
        ...buildHealthLogsAiExport(rides, from, to, settings),
        legend: {
            settings: LEGEND_SETTINGS,
            macroRangeCols: LEGEND_MACRO_RANGE_COLS,
            dayCols: LEGEND_DAY_COLS,
            summaryCols: LEGEND_SUMMARY_COLS,
        },
        summaryCols: [...CYCLING_SUMMARY_COLS],
        summary: summaryToRow(summary),
    };
}
