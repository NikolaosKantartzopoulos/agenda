'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { listDailyLogs } from '../_api/health-client';
import { useHealthDateRange } from './health-date-range-context';
import { healthKeys } from '../_helpers/healthKeys';
import { healthCustomRangeQueryOptions, healthQueryOptions } from '../_helpers/healthQueryOptions';
import type { DailyLogDto, HrZoneBpmLimits, MacroRangeDto, UserTargetsDto } from '../_types/health-types';
import { DEFAULT_HR_ZONE_BPM } from '../_utils/hrZoneBpm';
import {
    useHealthDailyLogsPresetQuery,
    useHealthMacroRangesQuery,
    useHealthUserTargetsQuery,
} from '../_hooks/useHealthQueries';

type HealthModuleQueriesContextValue = {
    logs: DailyLogDto[];
    macroRanges: MacroRangeDto[];
    userTargets: UserTargetsDto | null;
    maintenanceCalories: number;
    targetFiberGrams: number;
    hrZoneBpm: HrZoneBpmLimits;
    loading: boolean;
    refreshing: boolean;
    queryError: unknown;
    refetchAll: () => Promise<void>;
};

const HealthModuleQueriesContext = React.createContext<HealthModuleQueriesContextValue | null>(null);

export function HealthModuleQueriesProvider({ children }: { children: React.ReactNode }) {
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { activePresetId, from, to } = useHealthDateRange();

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username);

    const presetLogsQuery = useHealthDailyLogsPresetQuery(
        activeTeamId,
        username,
        activePresetId ?? '30d',
        queryEnabled && activePresetId !== null
    );

    const customLogsQuery = useQuery({
        queryKey: healthKeys.dailyLogs(activeTeamId ?? 'missing', username ?? 'missing', from, to),
        queryFn: ({ signal }) => listDailyLogs(activeTeamId!, username!, from, to, { signal }),
        enabled: queryEnabled && activePresetId === null,
        ...healthCustomRangeQueryOptions,
    });

    const logsQuery = activePresetId !== null ? presetLogsQuery : customLogsQuery;
    const macroRangesQuery = useHealthMacroRangesQuery(queryEnabled);
    const userTargetsQuery = useHealthUserTargetsQuery(activeTeamId, username, queryEnabled);

    const logs = logsQuery.data ?? [];
    const macroRanges = macroRangesQuery.data ?? [];
    const userTargets = userTargetsQuery.data ?? null;
    const maintenanceCalories = userTargets?.maintenanceCalories ?? 2100;
    const targetFiberGrams = userTargets?.dailyNutrients?.fiberGrams ?? userTargets?.targetFiberGrams ?? 30;
    const hrZoneBpm: HrZoneBpmLimits = userTargets?.hrZoneBpm ?? DEFAULT_HR_ZONE_BPM;

    const loading =
        !isLoaded
        || (queryEnabled
            && (logsQuery.isLoading || macroRangesQuery.isLoading || userTargetsQuery.isLoading));

    const refreshing =
        queryEnabled
        && (logsQuery.isFetching || macroRangesQuery.isFetching || userTargetsQuery.isFetching)
        && !loading;

    const queryError = logsQuery.error ?? macroRangesQuery.error ?? userTargetsQuery.error;

    const refetchAll = React.useCallback(async () => {
        await Promise.all([
            logsQuery.refetch(),
            macroRangesQuery.refetch(),
            userTargetsQuery.refetch(),
        ]);
    }, [logsQuery, macroRangesQuery, userTargetsQuery]);

    const value = React.useMemo<HealthModuleQueriesContextValue>(
        () => ({
            logs,
            macroRanges,
            userTargets,
            maintenanceCalories,
            targetFiberGrams,
            hrZoneBpm,
            loading,
            refreshing,
            queryError,
            refetchAll,
        }),
        [
            logs,
            macroRanges,
            userTargets,
            maintenanceCalories,
            targetFiberGrams,
            hrZoneBpm,
            loading,
            refreshing,
            queryError,
            refetchAll,
        ]
    );

    return (
        <HealthModuleQueriesContext.Provider value={value}>
            {children}
        </HealthModuleQueriesContext.Provider>
    );
}

export function useHealthModuleQueries(): HealthModuleQueriesContextValue {
    const ctx = React.useContext(HealthModuleQueriesContext);
    if (!ctx) {
        throw new Error('useHealthModuleQueries must be used within HealthModuleQueriesProvider');
    }
    return ctx;
}
