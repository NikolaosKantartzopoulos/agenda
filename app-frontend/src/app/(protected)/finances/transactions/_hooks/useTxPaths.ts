'use client';

import { useQuery } from '@tanstack/react-query';
import { getTxPaths, txPathsKeys, type TxPathsKind } from '@/app/(protected)/finances/_api/tx-paths-api';

export function useTxPaths(activeTeamId: string | null | undefined, pathsKind: TxPathsKind) {
    return useQuery({
        queryKey: txPathsKeys.kind(activeTeamId || 'missing', pathsKind),
        queryFn: () => getTxPaths(activeTeamId!, pathsKind),
        enabled: Boolean(activeTeamId),
        staleTime: 10 * 60 * 1000,
    });
}
