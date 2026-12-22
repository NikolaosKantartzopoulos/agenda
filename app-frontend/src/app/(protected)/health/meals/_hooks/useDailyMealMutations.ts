import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { RefObject } from 'react';
import toast from 'react-hot-toast';

import { translate as tr } from '@/i18n/translate';
import { getDailyLog, updateDailyLog } from '../../_api/health-client';
import { healthKeys } from '../../_helpers/healthKeys';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import type { DailyLogDto } from '../../_types/health-types';
import { copyMissingLoggedFoodDetails, reorderDailyLogMeals, subtractEatenMealFromLog } from '../_utils/mealTotals';

export function dailyMealMutationScope(teamId: string | null | undefined, username: string | undefined, date: string) {
    return { id: JSON.stringify(healthKeys.dailyLog(teamId ?? 'missing', username ?? 'missing', date)) };
}

export function useReorderDailyMeals(
    teamId: string | null | undefined,
    username: string | undefined,
    date: string,
    pendingFoodChangesRef?: RefObject<Promise<void>>,
) {
    return useDailyMealMutation(teamId, username, date, reorderDailyLogMeals, {
        pendingFoodChangesRef,
        errorMessage: tr("Could not reorder meals"),
    });
}

export function useRemoveDailyMeal(
    teamId: string | null | undefined,
    username: string | undefined,
    date: string,
    pendingFoodChangesRef?: RefObject<Promise<void>>,
) {
    return useDailyMealMutation(teamId, username, date, subtractEatenMealFromLog, {
        pendingFoodChangesRef,
        errorMessage: tr("Could not remove meal"),
        successMessage: tr("Removed from log"),
    });
}

export function useCopyDailyMealNutrients(
    teamId: string | null | undefined,
    username: string | undefined,
    date: string,
    pendingFoodChangesRef?: RefObject<Promise<void>>,
) {
    return useDailyMealMutation(teamId, username, date, copyMissingLoggedFoodDetails, {
        pendingFoodChangesRef,
        errorMessage: tr("Could not copy nutrient values."),
        successMessage: tr("Nutrient values copied to the daily log."),
    });
}

function useDailyMealMutation<T>(
    teamId: string | null | undefined,
    username: string | undefined,
    date: string,
    changeLog: (log: DailyLogDto, action: T) => DailyLogDto,
    { pendingFoodChangesRef, errorMessage, successMessage }: {
        pendingFoodChangesRef?: RefObject<Promise<void>>;
        errorMessage: string;
        successMessage?: string;
    },
) {
    const queryClient = useQueryClient();
    return useMutation({
        scope: dailyMealMutationScope(teamId, username, date),
        mutationFn: async (action: T) => {
            if (!teamId || !username || !date) throw new Error(tr("Missing team, user, or day"));
            const save = async () => {
                const current = await getDailyLog(teamId, username, date);
                const next = changeLog(current, action);
                const changed = next !== current;
                return { saved: changed ? await updateDailyLog(teamId, username, date, next) : current, changed };
            };
            if (!pendingFoodChangesRef) return save();
            const change = pendingFoodChangesRef.current.then(save);
            pendingFoodChangesRef.current = change.then(() => undefined, () => undefined);
            return change;
        },
        onSuccess: async ({ saved, changed }) => {
            if (!teamId || !username) return;
            const queryKey = healthKeys.dailyLog(teamId, username, saved.logDate);
            queryClient.setQueryData(queryKey, saved);
            queryClient.setQueriesData({ queryKey }, saved);
            await invalidateHealthDailyLogCache(queryClient, teamId, username, saved.logDate);
            if (changed && successMessage) toast.success(successMessage);
        },
        onError: (error: unknown) => {
            toast.error(error instanceof Error ? error.message : errorMessage);
        },
    });
}
