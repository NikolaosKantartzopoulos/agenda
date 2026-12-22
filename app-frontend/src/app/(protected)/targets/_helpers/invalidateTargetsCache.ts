import type { QueryClient } from '@tanstack/react-query';

import type { TeamId, UserId } from '../_types/targets-types';
import { targetQueryKeys } from './targetQueryKeys';

/**
 * Refreshes all targets queries for this user (list, completed, failed, detail).
 * Uses refetchType 'all' so inactive queries update before navigation — the app
 * sets refetchOnMount: false globally.
 */
export async function invalidateTargetsCache(
    queryClient: QueryClient,
    teamId: TeamId,
    userId: UserId
): Promise<void> {
    await queryClient.invalidateQueries({
        queryKey: targetQueryKeys.all(teamId, userId),
        refetchType: 'all',
    });
}
