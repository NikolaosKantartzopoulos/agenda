import type { DailyLogDto, ExerciseKind } from '../../_types/health-types';
import { balanceChartColor, calorieBalance } from '../../_utils/healthColors';
import { dayCaloriesBurned, exerciseSection } from '../../_utils/exerciseSection';
import { HR_ZONE_COLORS } from '../../_utils/hrZoneColors';
import { parseDurationSeconds } from '../../_utils/healthListColors';

export function sortLogsChronological(logs: DailyLogDto[]): DailyLogDto[] {
    return [...logs].sort((a, b) => a.logDate.localeCompare(b.logDate));
}

export function shortChartDate(iso: string): string {
    const [, m, d] = iso.split('-');
    return `${d}/${m}`;
}

export function buildChronologicalSeries(logs: DailyLogDto[], maintenanceCalories: number) {
    const sorted = sortLogsChronological(logs);
    const labels = sorted.map((l) => shortChartDate(l.logDate));

    const consumed = sorted.map((l) => l.nutrition.caloriesConsumed);
    const burned = sorted.map((l) => {
        const v = dayCaloriesBurned(l);
        return v > 0 ? v : null;
    });
    const net = sorted.map((l) => l.nutrition.caloriesConsumed - dayCaloriesBurned(l));
    const balance = net.map((n) => calorieBalance(n, maintenanceCalories));

    const weight = sorted.map((l) =>
        l.weight != null && Number.isFinite(l.weight) ? l.weight : null
    );

    const fat = sorted.map((l) => l.nutrition.fatGrams);
    const protein = sorted.map((l) => l.nutrition.proteinGrams);
    const carbs = sorted.map((l) => l.nutrition.carbsGrams);
    const fiber = sorted.map((l) => l.nutrition.fiberGrams ?? 0);

    const distanceKm = sorted.map((l) => l.cycling?.distanceKm ?? null);
    const elevation = sorted.map((l) => l.cycling?.elevationGain ?? null);
    const avgHr = sorted.map((l) => l.cycling?.avgHr ?? null);
    const maxHr = sorted.map((l) => l.cycling?.maxHr ?? null);
    const caloriesPerMin = sorted.map((l) => l.cycling?.caloriesPerMin ?? null);
    const movingMin = sorted.map((l) => {
        const sec = parseDurationSeconds(l.cycling?.movingTime);
        return sec != null && sec > 0 ? Math.round(sec / 60) : null;
    });

    const hrZones = {
        z1: sorted.map((l) => l.cycling?.hrZones?.z1 ?? null),
        z2: sorted.map((l) => l.cycling?.hrZones?.z2 ?? null),
        z3: sorted.map((l) => l.cycling?.hrZones?.z3 ?? null),
        z4: sorted.map((l) => l.cycling?.hrZones?.z4 ?? null),
        z5: sorted.map((l) => l.cycling?.hrZones?.z5 ?? null),
    };

    return {
        sorted,
        labels,
        consumed,
        burned,
        net,
        balance,
        weight,
        fat,
        protein,
        carbs,
        fiber,
        distanceKm,
        elevation,
        avgHr,
        maxHr,
        caloriesPerMin,
        movingMin,
        hrZones,
    };
}

export function balanceBarColors(
    netValues: number[],
    maintenanceCalories: number
): string[] {
    return netValues.map((_, i) => {
        const balance = calorieBalance(netValues[i], maintenanceCalories);
        return balanceChartColor(balance);
    });
}

export function hasAnyNumeric(values: Array<number | null | undefined>): boolean {
    return values.some((v) => v != null && Number.isFinite(v) && v !== 0);
}

export function hasCyclingInRange(logs: DailyLogDto[]): boolean {
    return hasExerciseInRange(logs, 'cycling');
}

export function hasExerciseInRange(logs: DailyLogDto[], kind: ExerciseKind): boolean {
    return logs.some((l) => {
        const section = exerciseSection(l, kind);
        return (
            (section?.distanceKm ?? 0) > 0 ||
            (section?.caloriesBurned ?? 0) > 0 ||
            section?.avgHr != null
        );
    });
}

export function buildExerciseChartSeries(logs: DailyLogDto[], kind: ExerciseKind) {
    const sorted = sortLogsChronological(logs);
    const labels = sorted.map((l) => shortChartDate(l.logDate));
    const section = (l: DailyLogDto) => exerciseSection(l, kind);

    return {
        labels,
        distanceKm: sorted.map((l) => section(l)?.distanceKm ?? null),
        elevation: sorted.map((l) => section(l)?.elevationGain ?? null),
        avgHr: sorted.map((l) => section(l)?.avgHr ?? null),
        maxHr: sorted.map((l) => section(l)?.maxHr ?? null),
        caloriesPerMin: sorted.map((l) => section(l)?.caloriesPerMin ?? null),
        movingMin: sorted.map((l) => {
            const sec = parseDurationSeconds(section(l)?.movingTime);
            return sec != null && sec > 0 ? Math.round(sec / 60) : null;
        }),
        hrZones: {
            z1: sorted.map((l) => section(l)?.hrZones?.z1 ?? null),
            z2: sorted.map((l) => section(l)?.hrZones?.z2 ?? null),
            z3: sorted.map((l) => section(l)?.hrZones?.z3 ?? null),
            z4: sorted.map((l) => section(l)?.hrZones?.z4 ?? null),
            z5: sorted.map((l) => section(l)?.hrZones?.z5 ?? null),
        },
    };
}

export function hrZoneDatasetColors(): string[] {
    return [...HR_ZONE_COLORS];
}
