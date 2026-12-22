import type { QueryClient } from '@tanstack/react-query';
import { invalidateHomeDashboard } from '@/app/(protected)/home/_helpers/invalidateHomeDashboard';
import { txPathsKeys } from '@/app/(protected)/finances/_api/tx-paths-api';

/**
 * Invalidate all transaction-related queries (every kind's list, latest, top-picks)
 * and refetch even unmounted/inactive queries so navigation shows fresh data.
 *
 * Uses `refetchType: 'all'` because the global default `refetchOnMount: false`
 * would otherwise keep inactive caches stale after mutations on other pages.
 */
export function invalidateTransactionCache(queryClient: QueryClient, activeTeamId: string | null | undefined): Promise<void[]> {
    if (!activeTeamId) return Promise.resolve([]);

    return Promise.all([
        queryClient.invalidateQueries({
            queryKey: ['tx', activeTeamId],
            refetchType: 'all',
        }),
        queryClient.invalidateQueries({
            queryKey: ['finances', 'top-picks', activeTeamId],
            refetchType: 'all',
        }),
        queryClient.invalidateQueries({
            queryKey: txPathsKeys.all,
            refetchType: 'all',
        }),
        invalidateHomeDashboard(queryClient, activeTeamId),
    ]);
}
