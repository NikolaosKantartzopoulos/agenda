import type { QueryClient } from '@tanstack/react-query';
import { homeKeys } from '@/lib/api/v1/home/home-api';

/**
 * Invalidate the bundled home dashboard query so agenda, picks, and finances context refresh together.
 */
export function invalidateHomeDashboard(
    queryClient: QueryClient,
    activeTeamId?: string | null
): Promise<void> {
    return queryClient.invalidateQueries({
        queryKey: activeTeamId
            ? [...homeKeys.all, 'dashboard', activeTeamId]
            : [...homeKeys.all, 'dashboard'],
        refetchType: 'all',
    });
}
