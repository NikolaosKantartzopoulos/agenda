'use client';

import { useQuery } from '@tanstack/react-query';

import {
    getDailyLog,
    getUserTargets,
    listDailyLogs,
    listFoodEntries,
    listMacroRanges,
} from '../_api/health-client';
import { healthKeys } from '../_helpers/healthKeys';
import { healthCustomRangeQueryOptions, healthQueryOptions } from '../_helpers/healthQueryOptions';
import {
    dateRangeForPreset,
    matchDateRangePreset,
    type DateRangePresetId,
} from '../_utils/dateRangePresets';

export function useHealthDailyLogsPresetQuery(
    teamId: string | null | undefined,
    username: string | null | undefined,
    presetId: DateRangePresetId,
    enabled = true
) {
    return useQuery({
        queryKey: healthKeys.dailyLogsPreset(teamId ?? 'missing', username ?? 'missing', presetId),
        queryFn: ({ signal }) => {
            const { from, to } = dateRangeForPreset(presetId);
            return listDailyLogs(teamId!, username!, from, to, { signal });
        },
        enabled: Boolean(teamId && username && enabled),
        ...healthQueryOptions,
    });
}

/** Preset ranges (7d…all) use TanStack cache; custom from/to always refetch, never retained. */
export function useHealthDailyLogsQuery(
    teamId: string | null | undefined,
    username: string | null | undefined,
    from: string,
    to: string,
    enabled = true
) {
    const presetId = matchDateRangePreset(from, to);
    const queryEnabled = Boolean(teamId && username && enabled);

    const presetQuery = useHealthDailyLogsPresetQuery(
        teamId,
        username,
        presetId ?? '30d',
        queryEnabled && presetId !== null
    );

    const customRangeQuery = useQuery({
        queryKey: healthKeys.dailyLogs(teamId ?? 'missing', username ?? 'missing', from, to),
        queryFn: ({ signal }) => listDailyLogs(teamId!, username!, from, to, { signal }),
        enabled: queryEnabled && presetId === null,
        ...healthCustomRangeQueryOptions,
    });

    return presetId !== null ? presetQuery : customRangeQuery;
}

export function useHealthDailyLogQuery(
    teamId: string | null | undefined,
    username: string | null | undefined,
    logDate: string,
    enabled = true
) {
    return useQuery({
        queryKey: healthKeys.dailyLog(teamId ?? 'missing', username ?? 'missing', logDate),
        queryFn: ({ signal }) => getDailyLog(teamId!, username!, logDate, { signal }),
        enabled: Boolean(teamId && username && logDate && enabled),
        ...healthQueryOptions,
    });
}

export function useHealthMacroRangesQuery(enabled = true) {
    return useQuery({
        queryKey: healthKeys.macroRanges(),
        queryFn: ({ signal }) => listMacroRanges({ signal }),
        enabled,
        ...healthQueryOptions,
    });
}

export function useHealthFoodEntriesQuery(teamId: string | null | undefined, enabled = true) {
    return useQuery({
        queryKey: healthKeys.foodEntries(teamId ?? 'missing'),
        queryFn: ({ signal }) => listFoodEntries(teamId!, { signal }),
        enabled: Boolean(teamId && enabled),
    });
}

export function useHealthUserTargetsQuery(
    teamId: string | null | undefined,
    username: string | null | undefined,
    enabled = true
) {
    return useQuery({
        queryKey: healthKeys.userTargets(teamId ?? 'missing', username ?? 'missing'),
        queryFn: ({ signal }) => getUserTargets(teamId!, username!, { signal }),
        enabled: Boolean(teamId && username && enabled),
        ...healthQueryOptions,
    });
}
