'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import { defaultRoutesByTimeDateRange } from '../../_utils/dateRangePresets';
import { hasCyclingData } from '../_utils/cyclingHelpers';
import {
    DEFAULT_MIN_RIDE_COUNT,
    type MinRideCountFilter,
} from '../../_components/RouteRideCountFilter';
import {
    buildRoutesByTimeHref,
    computeRouteTimeOverview,
    type RouteTimeOverviewRow,
} from '../_utils/routeTimeOverview';
import { useHealthDailyLogsQuery } from '../../_hooks/useHealthQueries';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';

function isMinRideCount(value: unknown): value is MinRideCountFilter {
    return value === 1 || value === 2 || value === 3;
}

function rangeFromSearchParams(searchParams: URLSearchParams): { from: string; to: string } {
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    if (from && to) return { from, to };
    return defaultRoutesByTimeDateRange();
}

export function useRoutesByTimePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const [from, setFromState] = React.useState(() => rangeFromSearchParams(searchParams).from);
    const [to, setToState] = React.useState(() => rangeFromSearchParams(searchParams).to);
    const { uiError, handleError, clearError } = useHealthError();
    const [minRideCount, setMinRideCount] = useStoredJsonPreference<MinRideCountFilter>(
        PREF_KEYS.healthRunningMinRideCount,
        DEFAULT_MIN_RIDE_COUNT,
        isMinRideCount,
    );

    React.useEffect(() => {
        if (searchParams.get('from') && searchParams.get('to')) return;
        const def = defaultRoutesByTimeDateRange();
        setFromState(def.from);
        setToState(def.to);
        router.replace(buildRoutesByTimeHref(def.from, def.to));
    }, [searchParams, router]);

    const syncUrl = React.useCallback(
        (nextFrom: string, nextTo: string) => {
            router.replace(buildRoutesByTimeHref(nextFrom, nextTo));
        },
        [router]
    );

    const toRef = React.useRef(to);
    const fromRef = React.useRef(from);
    React.useEffect(() => {
        toRef.current = to;
        fromRef.current = from;
    }, [from, to]);

    const setFrom = React.useCallback(
        (value: string) => {
            setFromState(value);
            syncUrl(value, toRef.current);
        },
        [syncUrl]
    );

    const setTo = React.useCallback(
        (value: string) => {
            setToState(value);
            syncUrl(fromRef.current, value);
        },
        [syncUrl]
    );

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username);
    const logsQuery = useHealthDailyLogsQuery(activeTeamId, username, from, to, queryEnabled);

    React.useEffect(() => {
        if (logsQuery.error) {
            handleError(logsQuery.error);
        }
    }, [logsQuery.error, handleError]);

    const rides = React.useMemo(
        () => (logsQuery.data ?? []).filter(hasCyclingData),
        [logsQuery.data]
    );

    const loading = !isLoaded || (queryEnabled && logsQuery.isLoading);
    const refreshing = queryEnabled && logsQuery.isFetching && !loading;

    const routes: RouteTimeOverviewRow[] = React.useMemo(() => {
        const all = computeRouteTimeOverview(rides);
        return all.filter((row) => row.rideCount >= minRideCount);
    }, [rides, minRideCount]);

    return {
        isLoaded,
        isAuthenticated,
        from,
        to,
        setFrom,
        setTo,
        minRideCount,
        setMinRideCount,
        routes,
        loading,
        refreshing,
        uiError,
        clearError,
    };
}
