import type { QueryClient } from '@tanstack/react-query';
import { invalidateHomeDashboard } from '@/app/(protected)/home/_helpers/invalidateHomeDashboard';

/**
 * Invalidate all calendar-related queries and refetch them even when no observer is mounted
 * (e.g. home "today" list while user is on create/edit). App-wide `refetchOnMount: false` would
 * otherwise keep stale data until a hard refresh.
 */
export function invalidateCalendarCache(
    queryClient: QueryClient,
    activeTeamId?: string | null
): Promise<void[]> {
    return Promise.all([
        queryClient.invalidateQueries({
            queryKey: ['calendar'],
            refetchType: 'all',
        }),
        invalidateHomeDashboard(queryClient, activeTeamId),
    ]);
}
