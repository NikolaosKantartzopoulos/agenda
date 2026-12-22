import type { DailyLogDto, ExerciseKind, ExerciseSection } from '../_types/health-types';

export function exerciseSection(
    log: DailyLogDto,
    kind: ExerciseKind
): ExerciseSection | null | undefined {
    return kind === 'running' ? log.running : log.cycling;
}

/** Calories burned on the day: cycling plus running, each zero when that activity is absent. */
export function dayCaloriesBurned(log: DailyLogDto): number {
    return (log.cycling?.caloriesBurned ?? 0) + (log.running?.caloriesBurned ?? 0);
}
