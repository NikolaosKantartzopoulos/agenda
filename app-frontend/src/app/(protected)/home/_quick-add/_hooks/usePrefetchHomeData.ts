'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { getTxPaths, txPathsKeys } from '@/app/(protected)/finances/_api/tx-paths-api';

/**
 * Warm caches used from Home quick actions:
 * - ongoing tx list for "30 Days" ({@link useTxListPage})
 * - ongoing tx paths for quick-add → create ({@link useTxPaths})
 *
 * Note folders / calendar series are prefetched after the dashboard settles
 * (see {@link HomeDashboardProvider}) so they do not contend with first paint.
 *
 * Runs in parallel with the home dashboard fetch — does not block page render.
 */
export function usePrefetchHomeData() {
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded } = useMeContext();

    React.useEffect(() => {
        if (!isLoaded || !activeTeamId) return;

        void queryClient.prefetchQuery({
            queryKey: ['tx', activeTeamId, 'ongoing'],
            queryFn: async () => {
                const url = `${API_BASE}/v1/finances/transactions/ongoing`;
                const res = await apiFetch(url, { method: 'GET' });
                return res.json();
            },
            staleTime: 5 * 60 * 1000,
        });

        void queryClient.prefetchQuery({
            queryKey: txPathsKeys.kind(activeTeamId, 'ongoing'),
            queryFn: () => getTxPaths(activeTeamId, 'ongoing'),
            staleTime: 10 * 60 * 1000,
        });
    }, [activeTeamId, isLoaded, queryClient]);
}
