'use client';

import { translate as tr } from '@/i18n/translate';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
    createTarget,
    deleteTarget,
    markTargetComplete,
    markTargetFailed,
    removeTargetDate,
} from '../_api/targets-client';
import { invalidateTargetsCache } from '../_helpers/invalidateTargetsCache';
import useTargetsError from '@/hooks/useTargetsError';
import type { CreateTargetRequest, TargetId, TeamId, UserId } from '../_types/targets-types';

export function useTargetsMutations(teamId: TeamId | undefined, userId: UserId | undefined) {
    const queryClient = useQueryClient();
    const { uiError, clearError, handleError } = useTargetsError();

    const invalidate = async () => {
        if (!teamId || !userId) return;
        await invalidateTargetsCache(queryClient, teamId, userId);
    };

    const markFailedMutation = useMutation({
        mutationFn: async (targetId: TargetId) => {
            if (!teamId || !userId) throw new Error(tr("Not signed in"));
            return markTargetFailed(teamId, userId, targetId);
        },
        onSuccess: invalidate,
        onError: handleError,
    });

    const markCompleteMutation = useMutation({
        mutationFn: async ({ targetId, dateIso }: { targetId: TargetId; dateIso: string }) => {
            if (!teamId || !userId) throw new Error(tr("Not signed in"));
            return markTargetComplete(teamId, userId, targetId, dateIso);
        },
        onSuccess: invalidate,
        onError: handleError,
    });

    const removeDateMutation = useMutation({
        mutationFn: async ({ targetId, dateIso }: { targetId: TargetId; dateIso: string }) => {
            if (!teamId || !userId) throw new Error(tr("Not signed in"));
            return removeTargetDate(teamId, userId, targetId, dateIso);
        },
        onSuccess: invalidate,
        onError: handleError,
    });

    const deleteMutation = useMutation({
        mutationFn: async (targetId: TargetId) => {
            if (!teamId || !userId) throw new Error(tr("Not signed in"));
            await deleteTarget(teamId, userId, targetId);
            return targetId;
        },
        onSuccess: invalidate,
        onError: handleError,
    });

    const createTargetMutation = useMutation({
        mutationFn: async (payload: CreateTargetRequest) => {
            if (!teamId || !userId) throw new Error(tr("Not signed in"));
            return createTarget(teamId, userId, payload);
        },
        onSuccess: invalidate,
        onError: handleError,
    });

    return {
        markFailedMutation,
        markCompleteMutation,
        removeDateMutation,
        deleteMutation,
        createTargetMutation,
        uiError,
        clearError,
    };
}

export { completionKeyForToggle } from '../_helpers/targetCompletion';
