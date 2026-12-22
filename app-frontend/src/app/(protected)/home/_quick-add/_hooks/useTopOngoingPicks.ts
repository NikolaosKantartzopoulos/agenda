'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { useMeContext } from '@/contexts/me-context';

export type TopPickItem = {
    categoryId: string;
    subcategoryId: string;
    entryId: string;
    occurrences: number;
    lastUsedDate: string | null;
};

export function useTopOngoingPicks(limit = 18) {
    const { activeTeamId } = useMeContext();

    // Get timezone so the backend knows the user's local month boundaries
    const tz = React.useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

    const {
        data: items = [],
        isLoading: loading,
        error,
        refetch: reload
    } = useQuery({
        queryKey: ['finances', 'top-picks', activeTeamId, limit, tz],
        queryFn: async () => {
            const url = `${API_BASE}/v1/finances/transactions/ongoing/top-picks?limit=${limit}&tz=${encodeURIComponent(tz)}`;
            const res = await apiFetch(url, { method: 'GET', cache: 'no-store' });
            return (await res.json()) as TopPickItem[];
        },
        enabled: !!activeTeamId,
        staleTime: 10 * 60 * 1000,
    });

    return {
        items,
        loading,
        error: error instanceof Error ? error.message : null,
        reload,
        activeTeamId
    };
}
