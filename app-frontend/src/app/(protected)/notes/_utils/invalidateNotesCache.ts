import type { Query, QueryClient } from '@tanstack/react-query';

import { notesKeys } from './notesKeys';

/**
 * Invalidate all notes queries and refetch fetchable queries even when no observer is mounted.
 * App-wide `refetchOnMount: false` would otherwise keep inactive list/folder
 * caches stale after mutations on other pages. Some optimistic notes caches are
 * created with `setQueryData` before their page query has mounted, so they do
 * not have a queryFn yet and cannot be refetched directly.
 */
export async function invalidateNotesCache(queryClient: QueryClient): Promise<void> {
    await queryClient.invalidateQueries({
        queryKey: notesKeys.all,
        refetchType: 'none',
    });

    await queryClient.refetchQueries({
        queryKey: notesKeys.all,
        type: 'all',
        predicate: (query: Query) => typeof query.options.queryFn === 'function',
    });
}
