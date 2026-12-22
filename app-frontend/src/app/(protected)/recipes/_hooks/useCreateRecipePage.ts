'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import { createRecipe } from '../_api/recipes-client';
import type { TeamId, RecipeDto } from '../_types/recipes-types';
import { invalidateRecipesCache } from '../_helpers/invalidateRecipesCache';

export type ApiError = {
    code: string;
    message: string;
    severity?: 'error' | 'warning' | 'info';
};

export function useCreateRecipePage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    const [title, setTitle] = React.useState('');
    const [emoji, setEmoji] = React.useState('');
    const [ingredients, setIngredients] = React.useState('');
    const [method, setMethod] = React.useState('');
    const [favorite, setFavorite] = React.useState(false);
    const [error, setError] = React.useState<ApiError | null>(null);

    const formRef = React.useRef<HTMLFormElement>(null);

    const {
        mutateAsync: createRecipeMutation,
        isPending: submitting,
    } = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No active team"));
            }

            const chosenEmoji = emoji.trim() || '🍲';

            const payload = {
                title: title.trim(),
                emoji: chosenEmoji,
                ingredients: ingredients.trim() || null,
                method: method.trim() || null,
                favorite,
            };

            return createRecipe(teamId, payload);
        },
        onSuccess: async (created) => {
            if (!teamId) return;

            const createdRecipe = created as RecipeDto;

            // recipes list cache
            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) => {
                    const next = (prev ?? []).concat(createdRecipe);
                    // same sort logic: favorites first, then A–Z
                    return next.sort((a, b) => {
                        if (a.favorite !== b.favorite) {
                            return a.favorite ? -1 : 1;
                        }
                        return (a.title ?? '').localeCompare(b.title ?? '', 'el');
                    });
                }
            );

            // detail cache
            queryClient.setQueryData<RecipeDto | undefined>(
                ['recipes', 'detail', teamId, createdRecipe.id],
                createdRecipe
            );

            await invalidateRecipesCache(queryClient);

            // back to list
            router.push('/recipes');
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const canSubmit = !!title.trim() && !!teamId && !submitting;

    const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (canSubmit) {
                formRef.current?.dispatchEvent(
                    new Event('submit', { cancelable: true, bubbles: true })
                );
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!teamId || !title.trim()) return;

        setError(null);
        await createRecipeMutation();
    };

    const handleCancel = () => {
        router.push('/recipes');
    };

    return {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        teamId,

        title,
        setTitle,
        emoji,
        setEmoji,
        ingredients,
        setIngredients,
        method,
        setMethod,
        favorite,
        setFavorite,
        formRef,
        canSubmit,
        submitting,

        error,
        setError,

        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    };
}
