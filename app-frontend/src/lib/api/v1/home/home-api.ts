'use client';

import { apiFetch, API_BASE } from '@/lib/apiFetch';
import type { HomeDashboardResponse } from './home-types';


export const homeKeys = {
    all: ['home'] as const,
    dashboard: (teamId: string, tz: string, topPicksLimit: number, latestLimit: number) =>
        [...homeKeys.all, 'dashboard', teamId, tz, topPicksLimit, latestLimit] as const,
};

export async function getHomeDashboard(
    teamId: string,
    tz: string,
    topPicksLimit = 18,
    latestLimit = 5
): Promise<HomeDashboardResponse> {
    const params = new URLSearchParams({
        tz,
        topPicksLimit: String(topPicksLimit),
        latestLimit: String(latestLimit),
    });
    const res = await apiFetch(`${API_BASE}/v1/home/dashboard?${params.toString()}`, {
        method: 'GET',
        cache: 'no-store',
    });
    return (await res.json()) as HomeDashboardResponse;
}
