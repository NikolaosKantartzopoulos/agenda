import type { QueryClient } from '@tanstack/react-query';

import type { DateRangePresetId } from '../_utils/dateRangePresets';
import { presetsContainingLogDate } from '../_utils/dateRangePresets';
import { healthKeys } from './healthKeys';

const PRESET_IDS = new Set<DateRangePresetId>(['7d', '30d', '3m', '6m', '9m', '12m', 'all']);

function isDailyLogsQueryKey(key: readonly unknown[]): key is readonly [string, string, string, string, ...unknown[]] {
    return key[0] === 'health' && key[1] === 'daily-logs';
}

/**
 * Invalidate preset daily-log caches (7d…all) whose window includes `logDate`.
 * Custom date ranges are not cached — no invalidation needed for those.
 */
export async function invalidateHealthDailyLogsCache(
    queryClient: QueryClient,
    teamId: string,
    username: string,
    logDate: string
): Promise<void> {
    const affectedPresets = new Set(presetsContainingLogDate(logDate));

    await queryClient.invalidateQueries({
        predicate: (query) => {
            const key = query.queryKey;
            if (!isDailyLogsQueryKey(key) || key[2] !== teamId || key[3] !== username) {
                return false;
            }

            const presetId = key[4];
            return (
                typeof presetId === 'string'
                && PRESET_IDS.has(presetId as DateRangePresetId)
                && affectedPresets.has(presetId as DateRangePresetId)
            );
        },
        refetchType: 'all',
    });
}

export async function invalidateHealthDailyLogCache(
    queryClient: QueryClient,
    teamId: string,
    username: string,
    logDate: string
): Promise<void> {
    await Promise.all([
        queryClient.invalidateQueries({
            queryKey: healthKeys.dailyLog(teamId, username, logDate),
            refetchType: 'all',
        }),
        invalidateHealthDailyLogsCache(queryClient, teamId, username, logDate),
    ]);
}

export async function invalidateHealthSettingsCache(
    queryClient: QueryClient,
    teamId: string,
    username: string
): Promise<void> {
    await Promise.all([
        queryClient.invalidateQueries({
            queryKey: healthKeys.macroRanges(),
            refetchType: 'all',
        }),
        queryClient.invalidateQueries({
            queryKey: healthKeys.userTargets(teamId, username),
            refetchType: 'all',
        }),
    ]);
}
