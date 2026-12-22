'use client';

import { useMeContext } from '@/contexts/me-context';
import { useHealthUserTargetsQuery } from '../../_hooks/useHealthQueries';
import { DEFAULT_HR_ZONE_BPM } from '../../_utils/hrZoneBpm';
import { useRouteDetailPage } from './useRouteDetailPage';

export function useRouteGraphsPage(routeKeyParam: string) {
    const detail = useRouteDetailPage(routeKeyParam);
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const targetsQuery = useHealthUserTargetsQuery(
        activeTeamId,
        username,
        Boolean(isLoaded && isAuthenticated && activeTeamId && username)
    );

    const hrZoneBpm = targetsQuery.data?.hrZoneBpm ?? DEFAULT_HR_ZONE_BPM;
    const routeHref = routeKeyParam
        ? `/health/cycling/routes/${routeKeyParam}`
        : '/health/cycling';

    return {
        ...detail,
        hrZoneBpm,
        routeHref,
    };
}
