'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import { useHealthDateRange } from '../_context/health-date-range-context';
import { useHealthModuleQueries } from '../_context/health-module-queries-context';
import { deleteDailyLog, getDailyLog, updateDailyLog } from '../_api/health-client';
import { invalidateHealthDailyLogCache } from '../_helpers/invalidateHealthCache';
import { emptyNutrition } from '../_utils/healthLogLlm';
import { wizardHref } from '../new/_utils/wizardParams';

function sortLogsDescByDate<T extends { logDate: string }>(logs: T[]): T[] {
    return [...logs].sort((a, b) => (a.logDate < b.logDate ? 1 : a.logDate > b.logDate ? -1 : 0));
}

export function useHealthListPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { from, to } = useHealthDateRange();
    const {
        logs: rawLogs,
        macroRanges,
        userTargets,
        maintenanceCalories,
        targetFiberGrams,
        hrZoneBpm,
        loading,
        refreshing,
        queryError,
        refetchAll,
    } = useHealthModuleQueries();
    const { uiError, handleError, clearError } = useHealthError();
    const [deleteDate, setDeleteDate] = React.useState<string | null>(null);
    const [deleteBikeDate, setDeleteBikeDate] = React.useState<string | null>(null);
    const [deleteRunDate, setDeleteRunDate] = React.useState<string | null>(null);
    const [emptyMealsDate, setEmptyMealsDate] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (queryError) {
            handleError(queryError);
        }
    }, [queryError, handleError]);

    const logs = React.useMemo(() => sortLogsDescByDate(rawLogs), [rawLogs]);

    const deleteMutation = useMutation({
        mutationFn: async (logDate: string) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            await deleteDailyLog(activeTeamId, username, logDate);
        },
        onSuccess: async (_data, logDate) => {
            toast.success(tr("Entry deleted"));
            setDeleteDate(null);
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Delete failed"));
        },
    });

    const deleteBikeMutation = useMutation({
        mutationFn: async (logDate: string) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            const current = await getDailyLog(activeTeamId, username, logDate);
            return updateDailyLog(activeTeamId, username, logDate, { ...current, cycling: null });
        },
        onSuccess: async (_data, logDate) => {
            toast.success(tr("Bike ride removed"));
            setDeleteBikeDate(null);
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Could not remove bike ride"));
        },
    });

    const deleteRunMutation = useMutation({
        mutationFn: async (logDate: string) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            const current = await getDailyLog(activeTeamId, username, logDate);
            return updateDailyLog(activeTeamId, username, logDate, { ...current, running: null });
        },
        onSuccess: async (_data, logDate) => {
            toast.success(tr("Run removed"));
            setDeleteRunDate(null);
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Could not remove run"));
        },
    });

    const emptyMealsMutation = useMutation({
        mutationFn: async (logDate: string) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            const current = await getDailyLog(activeTeamId, username, logDate);
            return updateDailyLog(activeTeamId, username, logDate, {
                ...current,
                nutrition: emptyNutrition(),
            });
        },
        onSuccess: async (_data, logDate) => {
            toast.success(tr("Meals cleared"));
            setEmptyMealsDate(null);
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Could not clear meals"));
        },
    });

    const handleView = (logDate: string) => router.push(`/health/${logDate}`);
    const handleEdit = (logDate: string) => router.push(`/health/${logDate}/edit`);
    const handleCreate = () => router.push('/health/new');
    const handleAddMeals = (logDate: string) =>
        router.push(`/health/meals?logDate=${encodeURIComponent(logDate)}`);
    const handleAddBike = (logDate: string) =>
        router.push(wizardHref('/health/new/bike', { date: logDate, mode: 'update' }));
    const handleUpdateBike = (logDate: string) =>
        router.push(wizardHref('/health/new/bike', { date: logDate, mode: 'update' }));
    const handleAddRun = (logDate: string) =>
        router.push(wizardHref('/health/new/run', { date: logDate, mode: 'update' }));
    const handleUpdateRun = (logDate: string) =>
        router.push(wizardHref('/health/new/run', { date: logDate, mode: 'update' }));

    const confirmDelete = async () => {
        if (!deleteDate) return;
        await deleteMutation.mutateAsync(deleteDate);
    };

    const confirmDeleteBike = async () => {
        if (!deleteBikeDate) return;
        await deleteBikeMutation.mutateAsync(deleteBikeDate);
    };

    const confirmDeleteRun = async () => {
        if (!deleteRunDate) return;
        await deleteRunMutation.mutateAsync(deleteRunDate);
    };

    const confirmEmptyMeals = async () => {
        if (!emptyMealsDate) return;
        await emptyMealsMutation.mutateAsync(emptyMealsDate);
    };

    const reload = React.useCallback(async () => {
        clearError();
        await refetchAll();
    }, [clearError, refetchAll]);

    return {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        username,
        from,
        to,
        logs,
        macroRanges,
        userTargets,
        maintenanceCalories,
        targetFiberGrams,
        hrZoneBpm,
        loading,
        refreshing,
        uiError,
        clearError,
        reload,
        handleView,
        handleEdit,
        handleCreate,
        handleAddMeals,
        handleAddBike,
        handleUpdateBike,
        handleAddRun,
        handleUpdateRun,
        deleteDate,
        setDeleteDate,
        confirmDelete,
        deleting: deleteMutation.isPending,
        deleteBikeDate,
        setDeleteBikeDate,
        confirmDeleteBike,
        deletingBike: deleteBikeMutation.isPending,
        deleteRunDate,
        setDeleteRunDate,
        confirmDeleteRun,
        deletingRun: deleteRunMutation.isPending,
        emptyMealsDate,
        setEmptyMealsDate,
        confirmEmptyMeals,
        emptyingMeals: emptyMealsMutation.isPending,
    };
}
