import type { DailyLogDto, ExerciseKind } from '../_types/health-types';
import { dayCaloriesBurned, exerciseSection } from './exerciseSection';
import { parseDurationSeconds } from './healthListColors';

export type HealthSortColumn =
    | 'logDate'
    | 'weight'
    | 'consumed'
    | 'burned'
    | 'net'
    | 'balance'
    | 'fat'
    | 'protein'
    | 'carbs'
    | 'fiber'
    | 'z1'
    | 'z2'
    | 'z3'
    | 'z4'
    | 'z5'
    | 'avgSpeed'
    | 'maxSpeed'
    | 'avgHr'
    | 'maxHr'
    | 'moving'
    | 'total'
    | 'distanceKm'
    | 'elevation'
    | 'caloriesPerMin';

export type SortDirection = 'asc' | 'desc';

function num(v: number | null | undefined): number | null {
    return v != null && Number.isFinite(v) ? v : null;
}

export function getSortValue(
    log: DailyLogDto,
    column: HealthSortColumn,
    maintenanceCalories?: number,
    exercise: ExerciseKind = 'cycling'
): string | number | null {
    const n = log.nutrition;
    const c = exerciseSection(log, exercise);
    const burned = dayCaloriesBurned(log);
    const net = n.caloriesConsumed - burned;

    switch (column) {
        case 'logDate':
            return log.logDate;
        case 'weight':
            return num(log.weight);
        case 'consumed':
            return n.caloriesConsumed;
        case 'burned':
            return burned;
        case 'net':
            return net;
        case 'balance':
            return maintenanceCalories != null ? net - maintenanceCalories : null;
        case 'fat':
            return num(n.fatGrams);
        case 'protein':
            return num(n.proteinGrams);
        case 'carbs':
            return num(n.carbsGrams);
        case 'fiber':
            return num(n.fiberGrams ?? 0);
        case 'z1':
            return num(c?.hrZones?.z1);
        case 'z2':
            return num(c?.hrZones?.z2);
        case 'z3':
            return num(c?.hrZones?.z3);
        case 'z4':
            return num(c?.hrZones?.z4);
        case 'z5':
            return num(c?.hrZones?.z5);
        case 'avgSpeed':
            return num(c?.avgSpeed);
        case 'maxSpeed':
            return num(c?.maxSpeed);
        case 'avgHr':
            return num(c?.avgHr);
        case 'maxHr':
            return num(c?.maxHr);
        case 'moving':
            return parseDurationSeconds(c?.movingTime);
        case 'total':
            return parseDurationSeconds(c?.totalTime);
        case 'distanceKm':
            return num(c?.distanceKm);
        case 'elevation':
            return num(c?.elevationGain);
        case 'caloriesPerMin':
            return num(c?.caloriesPerMin);
        default:
            return null;
    }
}

function compareValues(a: string | number | null, b: string | number | null): number {
    const aNull = a == null;
    const bNull = b == null;
    if (aNull && bNull) return 0;
    if (aNull) return 1;
    if (bNull) return -1;

    if (typeof a === 'string' && typeof b === 'string') {
        return a.localeCompare(b);
    }
    return (a as number) - (b as number);
}

export function compareHealthLogs(
    a: DailyLogDto,
    b: DailyLogDto,
    column: HealthSortColumn,
    maintenanceCalories?: number,
    exercise: ExerciseKind = 'cycling'
): number {
    return compareValues(
        getSortValue(a, column, maintenanceCalories, exercise),
        getSortValue(b, column, maintenanceCalories, exercise)
    );
}

export function sortHealthLogs(
    logs: DailyLogDto[],
    column: HealthSortColumn,
    direction: SortDirection,
    maintenanceCalories?: number
): DailyLogDto[] {
    const sorted = [...logs];
    sorted.sort((a, b) => {
        const cmp = compareHealthLogs(a, b, column, maintenanceCalories);
        return direction === 'asc' ? cmp : -cmp;
    });
    return sorted;
}
