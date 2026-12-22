import type { DailyLogDto } from '../../_types/health-types';
import {
    getSortValue,
    type HealthSortColumn,
    type SortDirection,
} from '../../_utils/healthListSort';
import { normalizeRouteKey } from './routeColors';

export type CyclingSortColumn = HealthSortColumn | 'routeDescription' | 'caloriesBurned';

export function getCyclingSortValue(
    log: DailyLogDto,
    column: CyclingSortColumn
): string | number | null {
    if (column === 'routeDescription') {
        return normalizeRouteKey(log.running?.routeDescription) ?? '';
    }
    if (column === 'caloriesBurned') {
        return log.running?.caloriesBurned ?? 0;
    }
    return getSortValue(log, column as HealthSortColumn, undefined, 'running');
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

export function sortCyclingRides(
    rides: DailyLogDto[],
    column: CyclingSortColumn,
    direction: SortDirection
): DailyLogDto[] {
    const sorted = [...rides];
    sorted.sort((a, b) => {
        const cmp = compareValues(getCyclingSortValue(a, column), getCyclingSortValue(b, column));
        return direction === 'asc' ? cmp : -cmp;
    });
    return sorted;
}
