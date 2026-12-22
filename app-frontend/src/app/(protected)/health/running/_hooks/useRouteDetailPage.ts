'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import { getDailyLog, updateDailyLog } from '../../_api/health-client';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { useHealthDailyLogsPresetQuery } from '../../_hooks/useHealthQueries';
import type { DailyLogDto } from '../../_types/health-types';
import { todayIso } from '../../_utils/dateHelpers';
import { healthRunningRouteStatLabels } from '../../_utils/healthUiLabels';
import { mergeRunningIntoLog, persistDailyLog } from '../../new/_utils/upsertDailyLog';
import { hasCyclingData } from '../_utils/cyclingHelpers';
import { decodeRouteParam } from '../_utils/routeParam';
import { computeRouteDetailStats, type RouteDetailStats } from '../_utils/routeStats';

export function useRouteDetailPage(routeKeyParam: string) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const routeLabel = React.useMemo(() => {
        try {
            return decodeRouteParam(routeKeyParam);
        } catch {
            return null;
        }
    }, [routeKeyParam]);

    const queryEnabled = Boolean(
        isLoaded && isAuthenticated && activeTeamId && username && routeLabel
    );

    const logsQuery = useHealthDailyLogsPresetQuery(activeTeamId, username, 'all', queryEnabled);
    const { uiError, handleError, clearError } = useHealthError();

    React.useEffect(() => {
        if (!routeLabel && isLoaded && isAuthenticated) {
            handleError(new Error(tr("Invalid route link")));
        }
    }, [routeLabel, isLoaded, isAuthenticated, handleError]);

    React.useEffect(() => {
        if (logsQuery.error) {
            handleError(logsQuery.error);
        }
    }, [logsQuery.error, handleError]);

    const stats: RouteDetailStats | null = React.useMemo(() => {
        if (!routeLabel || !logsQuery.data) return null;
        const cyclingOnly = logsQuery.data.filter(hasCyclingData);
        return computeRouteDetailStats(cyclingOnly, routeLabel);
    }, [logsQuery.data, routeLabel]);

    const loading = !isLoaded || (queryEnabled && logsQuery.isLoading);

    const openDay = (logDate: string) => router.push(`/health/${logDate}`);

    const duplicateForTodayMutation = useMutation({
        mutationFn: async (source: DailyLogDto) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            if (!source.running) {
                throw new Error(healthRunningRouteStatLabels.rideCopyFailed);
            }
            const today = todayIso();
            if (source.logDate === today) {
                return null;
            }
            return persistDailyLog(activeTeamId, username, today, (existing) =>
                mergeRunningIntoLog(existing, today, source.running!)
            );
        },
        onSuccess: async (saved) => {
            if (!saved || !activeTeamId || !username) return;
            toast.success(healthRunningRouteStatLabels.rideCopied);
            await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : healthRunningRouteStatLabels.rideCopyFailed);
        },
    });

    const duplicatingLogDate = duplicateForTodayMutation.isPending
        ? (duplicateForTodayMutation.variables?.logDate ?? null)
        : null;

    const [deleteBikeDate, setDeleteBikeDate] = React.useState<string | null>(null);

    const deleteBikeMutation = useMutation({
        mutationFn: async (logDate: string) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            const current = await getDailyLog(activeTeamId, username, logDate);
            return updateDailyLog(activeTeamId, username, logDate, { ...current, running: null });
        },
        onSuccess: async (_data, logDate) => {
            toast.success(healthRunningRouteStatLabels.rideRemoved);
            setDeleteBikeDate(null);
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : healthRunningRouteStatLabels.rideRemoveFailed);
        },
    });

    const confirmDeleteBike = async () => {
        if (!deleteBikeDate) return;
        await deleteBikeMutation.mutateAsync(deleteBikeDate);
    };

    return {
        isLoaded,
        isAuthenticated,
        routeLabel,
        stats,
        loading,
        uiError,
        clearError,
        openDay,
        duplicateForToday: (ride: DailyLogDto) => duplicateForTodayMutation.mutate(ride),
        duplicatingLogDate,
        deleteBikeDate,
        setDeleteBikeDate,
        deletingBike: deleteBikeMutation.isPending,
        confirmDeleteBike,
    };
}
