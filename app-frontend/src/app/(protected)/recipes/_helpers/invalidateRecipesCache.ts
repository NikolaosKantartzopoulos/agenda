import type { QueryClient } from '@tanstack/react-query';

/**
 * Invalidate all recipes queries and refetch even when no observer is mounted.
 * App-wide `refetchOnMount: false` would otherwise keep inactive list/detail
 * caches stale after mutations on other pages.
 */
export function invalidateRecipesCache(queryClient: QueryClient): Promise<void> {
    return queryClient.invalidateQueries({
        queryKey: ['recipes'],
        refetchType: 'all',
    });
}
