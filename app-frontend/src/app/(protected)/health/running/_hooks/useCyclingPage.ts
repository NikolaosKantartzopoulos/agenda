'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import { useHealthDateRange } from '../../_context/health-date-range-context';
import { useHealthModuleQueries } from '../../_context/health-module-queries-context';
import { hasCyclingData } from '../_utils/cyclingHelpers';

function sortRidesDescByDate<T extends { logDate: string }>(rides: T[]): T[] {
    return [...rides].sort((a, b) => (a.logDate < b.logDate ? 1 : a.logDate > b.logDate ? -1 : 0));
}

export function useCyclingPage() {
    const router = useRouter();
    const { isLoaded, isAuthenticated, activeTeamId } = useMeContext();
    const { from, to } = useHealthDateRange();
    const {
        logs: rawLogs,
        macroRanges,
        userTargets,
        maintenanceCalories,
        hrZoneBpm,
        loading,
        refreshing,
        queryError,
    } = useHealthModuleQueries();
    const { uiError, handleError, clearError } = useHealthError();

    React.useEffect(() => {
        if (queryError) {
            handleError(queryError);
        }
    }, [queryError, handleError]);

    const rides = React.useMemo(
        () => sortRidesDescByDate(rawLogs.filter(hasCyclingData)),
        [rawLogs]
    );

    const openDay = (logDate: string) => router.push(`/health/${logDate}`);

    return {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        from,
        to,
        rides,
        macroRanges,
        userTargets,
        maintenanceCalories,
        hrZoneBpm,
        loading,
        refreshing,
        uiError,
        clearError,
        openDay,
    };
}
