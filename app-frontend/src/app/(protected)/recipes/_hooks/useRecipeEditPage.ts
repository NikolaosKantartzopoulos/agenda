'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import type { ApiError, RecipeDto, RecipeId, TeamId } from '../_types/recipes-types';
import { getRecipe, updateRecipe } from '../_api/recipes-client';
import { invalidateRecipesCache } from '../_helpers/invalidateRecipesCache';

export function useRecipeEditPage(recipeId: RecipeId) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [title, setTitle] = React.useState('');
    const [emoji, setEmoji] = React.useState('');
    const [ingredients, setIngredients] = React.useState('');
    const [method, setMethod] = React.useState('');
    const [favorite, setFavorite] = React.useState(false);
    const [error, setError] = React.useState<ApiError | null>(null);

    const formRef = React.useRef<HTMLFormElement>(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    // Fetch recipe
    const {
        data: recipe,
        isLoading: recipeLoading,
        error: recipeError,
    } = useQuery<RecipeDto, unknown>({
        queryKey: ['recipes', 'detail', teamId, recipeId],
        queryFn: () => getRecipe(teamId as TeamId, recipeId),
        enabled: !!teamId && !!recipeId,
        staleTime: 10 * 60 * 1000, // 10 min – don't refetch while you think
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
    });

    React.useEffect(() => {
        if (recipeError) {
            setError(apiErrorFromUnknown(recipeError));
        } else {
            setError(null);
        }
    }, [recipeError]);

    React.useEffect(() => {
        if (!recipe) return;
        setTitle(recipe.title ?? '');
        setEmoji(recipe.emoji ?? '');
        setIngredients(recipe.ingredients ?? '');
        setMethod(recipe.method ?? '');
        setFavorite(!!recipe.favorite);
    }, [recipe]);

    // Update mutation
    const {
        mutateAsync: updateRecipeMutation,
        isPending: submitting,
    } = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No active team"));
            }

            const effectiveEmoji = (emoji || '').trim() || '🍽️';

            const payload = {
                title: title.trim(),
                emoji: effectiveEmoji,
                ingredients: ingredients.trim() || null,
                method: method.trim() || null,
                favorite,
            };

            return updateRecipe(teamId, recipeId, payload);
        },
        onSuccess: async (updated) => {
            if (!teamId) return;

            const updatedRecipe = updated as RecipeDto;

            // Detail cache
            queryClient.setQueryData<RecipeDto | undefined>(
                ['recipes', 'detail', teamId, recipeId],
                updatedRecipe
            );

            // LIST cache – IMPORTANT: matches getRecipes key
            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) =>
                    prev?.map((r) =>
                        r.id === updatedRecipe.id ? updatedRecipe : r
                    ) ?? prev
            );

            await invalidateRecipesCache(queryClient);

            router.push(`/recipes/view/${encodeURIComponent(updatedRecipe.id)}`);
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
        await updateRecipeMutation();
    };

    const handleCancel = () => {
        if (recipe) {
            router.push(`/recipes/view/${encodeURIComponent(recipe.id)}`);
        } else {
            router.push('/recipes');
        }
    };

    return {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        teamId,

        recipe,
        recipeLoading,

        formRef,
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
        canSubmit,
        submitting,

        error,
        setError,

        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    };
}
