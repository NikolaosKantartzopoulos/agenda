import { createDailyLog, getDailyLog, updateDailyLog } from '../../_api/health-client';
import type {
    CyclingSection,
    DailyLogDto,
    RunningSection,
    TeamId,
    Username,
} from '../../_types/health-types';
import { normalizedFromUnknown } from '@/lib/errors/errorCore';
import { emptyNutrition } from '../../_utils/healthLogLlm';

export function isDailyLogNotFound(err: unknown): boolean {
    return normalizedFromUnknown(err).code?.toLowerCase() === 'daily_log_not_found';
}

export async function fetchDailyLogOrNull(
    teamId: TeamId,
    username: Username,
    logDate: string,
    opts?: { signal?: AbortSignal }
): Promise<DailyLogDto | null> {
    try {
        return await getDailyLog(teamId, username, logDate, opts);
    } catch (err) {
        if (isDailyLogNotFound(err)) return null;
        throw err;
    }
}

export async function persistDailyLog(
    teamId: TeamId,
    username: Username,
    logDate: string,
    build: (existing: DailyLogDto | null) => DailyLogDto
): Promise<DailyLogDto> {
    const existing = await fetchDailyLogOrNull(teamId, username, logDate);
    const body: DailyLogDto = { ...build(existing), logDate, version: existing?.version };
    if (existing) {
        return updateDailyLog(teamId, username, logDate, body);
    }
    return createDailyLog(teamId, username, body);
}

export function mergeCyclingIntoLog(
    existing: DailyLogDto | null,
    logDate: string,
    cycling: CyclingSection
): DailyLogDto {
    return {
        logDate,
        weight: existing?.weight ?? null,
        nutrition: existing?.nutrition ?? emptyNutrition(),
        cycling,
        running: existing?.running ?? null,
    };
}

export function mergeRunningIntoLog(
    existing: DailyLogDto | null,
    logDate: string,
    running: RunningSection
): DailyLogDto {
    return {
        logDate,
        weight: existing?.weight ?? null,
        nutrition: existing?.nutrition ?? emptyNutrition(),
        cycling: existing?.cycling ?? null,
        running,
    };
}
