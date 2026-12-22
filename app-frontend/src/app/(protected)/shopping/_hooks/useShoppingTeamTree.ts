'use client';

import * as React from 'react';
import { useMeContext } from '@/contexts/me-context';

import { getShoppingTree, tryCall } from '../_api/shopping-client';
import type { ShoppingTreeResponse } from '../_types/shopping-types';

export function useShoppingTeamTree() {
    const { activeTeamId } = useMeContext();
    const [tree, setTree] = React.useState<ShoppingTreeResponse>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const load = React.useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setError(null);
        const [data, err] = await tryCall(getShoppingTree(activeTeamId));
        if (err) setError(err.message);
        if (data) setTree(data);
        setLoading(false);
    }, [activeTeamId]);

    React.useEffect(() => {
        void load();
    }, [load]);

    return { tree, loading, error, reload: load, activeTeamId };
}
