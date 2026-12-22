import type { QueryClient } from '@tanstack/react-query';
import { invalidateHomeDashboard } from '@/app/(protected)/home/_helpers/invalidateHomeDashboard';
import { txPathsKeys } from '@/app/(protected)/finances/_api/tx-paths-api';
import { financesKeys } from '@/lib/api/v1/finances/finances-api';

/**
 * Invalidate finances context, tx-paths pickers, and home dashboard.
 * Uses `refetchType: 'all'` because global `refetchOnMount: false` would otherwise
 * keep inactive caches stale after category/subcategory/budget-entry mutations.
 */
export function invalidateFinancesContext(
    queryClient: QueryClient,
    activeTeamId: string | null | undefined
): Promise<void[]> {
    if (!activeTeamId) return Promise.resolve([]);

    return Promise.all([
        queryClient.invalidateQueries({
            queryKey: financesKeys.context(activeTeamId),
            refetchType: 'all',
        }),
        queryClient.invalidateQueries({
            queryKey: txPathsKeys.all,
            refetchType: 'all',
        }),
        invalidateHomeDashboard(queryClient, activeTeamId),
    ]);
}
