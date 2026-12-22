'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { normalizeGreek } from '@/lib/ui/utilities';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import { getRecipes, deleteRecipe, toggleRecipeFavorite } from '../_api/recipes-client';
import type { ApiError, RecipeDto, TeamId } from '../_types/recipes-types';
import { invalidateRecipesCache } from '../_helpers/invalidateRecipesCache';

export function useRecipesHomePage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [searchTerm, setSearchTerm] = React.useState('');
    const [error, setError] = React.useState<ApiError | null>(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    const {
        data: recipesData,
        isLoading,
        error: queryError,
    } = useQuery<RecipeDto[], unknown>({
        queryKey: ['recipes', teamId],
        queryFn: () => getRecipes(teamId as TeamId),
        enabled: !!teamId,
    });

    const recipes = recipesData ?? [];

    React.useEffect(() => {
        if (queryError) setError(apiErrorFromUnknown(queryError));
        else setError(null);
    }, [queryError]);

    // Mutations
    const deleteMutation = useMutation({
        mutationFn: async (recipeId: string) => {
            if (!teamId) throw new Error(tr("No team"));
            await deleteRecipe(teamId, recipeId);
            return recipeId;
        },
        onSuccess: async (deletedId) => {
            if (!teamId) return;

            // Update local list cache
            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) => prev?.filter((r) => r.id !== deletedId) ?? prev
            );

            // Drop any detail cache for this recipe
            queryClient.removeQueries({
                queryKey: ['recipes', 'detail', teamId, deletedId],
                exact: true,
            });

            await invalidateRecipesCache(queryClient);
        },
        onError: (e: any) => setError(apiErrorFromUnknown(e)),
    });

    const toggleFavoriteMutation = useMutation({
        mutationFn: async (recipeId: string) => {
            if (!teamId) throw new Error(tr("No team"));
            return toggleRecipeFavorite(teamId, recipeId);
        },
        onSuccess: async (updated) => {
            if (!teamId) return;

            // Update list
            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) =>
                    prev?.map((r) => (r.id === updated.id ? updated : r)) ?? prev
            );

            // If detail is cached, update it too
            queryClient.setQueryData<RecipeDto | undefined>(
                ['recipes', 'detail', teamId, updated.id],
                updated
            );

            await invalidateRecipesCache(queryClient);
        },
        onError: (e: any) => setError(apiErrorFromUnknown(e)),
    });

    // Filtering / search
    const visibleRecipes = React.useMemo(() => {
        const q = normalizeGreek(searchTerm.trim());

        const base = q
            ? recipes.filter((r) => {
                const haystack = normalizeGreek(
                    `${r.title ?? ''} ${r.ingredients ?? ''} ${r.method ?? ''}`
                );
                return haystack.includes(q);
            })
            : recipes;

        return [...base].sort((a, b) => {
            // 1. Separate by teamId (future-proof) — current page has only one team anyway
            if (a.teamId !== b.teamId) {
                return a.teamId.localeCompare(b.teamId);
            }

            // 2. Favorites first
            if (a.favorite !== b.favorite) {
                return a.favorite ? -1 : 1;
            }

            // 3. A–Z inside group
            return (a.title ?? '').localeCompare(b.title ?? '', 'el');
        });
    }, [recipes, searchTerm]);

    // Navigation handlers
    const handleOpen = (id: string) => {
        router.push(`/recipes/view/${encodeURIComponent(id)}`);
    };

    const handleCreate = () => {
        router.push('/recipes/create');
    };

    const handleEdit = (id: string) => {
        router.push(`/recipes/edit/${encodeURIComponent(id)}`);
    };

    const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(null);

    const handleDelete = (id: string) => {
        if (!teamId) return;
        setPendingDeleteId(id);
    };

    const cancelDelete = () => {
        if (!deleteMutation.isPending) setPendingDeleteId(null);
    };

    const confirmDelete = async () => {
        if (!teamId || !pendingDeleteId) return;
        try {
            await deleteMutation.mutateAsync(pendingDeleteId);
            setPendingDeleteId(null);
        } catch {
            // error surfaced via page error state
        }
    };

    const handleToggleFavorite = async (id: string) => {
        if (!teamId) return;
        await toggleFavoriteMutation.mutateAsync(id);
    };

    return {
        isLoaded,
        isAuthenticated,
        activeTeamId: teamId,
        recipes: visibleRecipes,
        rawRecipes: recipes,
        searchTerm,
        setSearchTerm,
        loading: !isLoaded || !isAuthenticated || isLoading,
        error,
        handleOpen,
        handleCreate,
        handleEdit,
        handleDelete,
        pendingDeleteId,
        cancelDelete,
        confirmDelete,
        deleteLoading: deleteMutation.isPending,
        handleToggleFavorite,
    };
}
