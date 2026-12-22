import type { HomeDashboardResponse } from '@/lib/api/v1/home/home-types';

const CACHE_PREFIX = 'home.dashboard.v1';

type CachedHomeDashboard = {
    savedAt: number;
    data: HomeDashboardResponse;
};

function queryCacheKey(teamId: string, tz: string, topPicksLimit: number, latestLimit: number): string {
    return `${teamId}|${tz}|${topPicksLimit}|${latestLimit}`;
}

function localDateKey(date: Date, timeZone: string): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}

function isUsableCache(entry: CachedHomeDashboard, tz: string): boolean {
    return localDateKey(new Date(entry.savedAt), tz) === localDateKey(new Date(), tz);
}

function readStore(): Record<string, CachedHomeDashboard> {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX);
        if (!raw) return {};
        const parsed = JSON.parse(raw) as Record<string, CachedHomeDashboard>;
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function writeStore(store: Record<string, CachedHomeDashboard>): void {
    try {
        localStorage.setItem(CACHE_PREFIX, JSON.stringify(store));
    } catch {
        // ignore quota errors
    }
}

export function loadHomeDashboardCache(
    teamId: string,
    tz: string,
    topPicksLimit: number,
    latestLimit: number
): HomeDashboardResponse | null {
    if (typeof window === 'undefined') return null;

    const entry = readStore()[queryCacheKey(teamId, tz, topPicksLimit, latestLimit)];
    if (!entry?.data || !isUsableCache(entry, tz)) return null;
    return entry.data;
}

export function saveHomeDashboardCache(
    teamId: string,
    tz: string,
    topPicksLimit: number,
    latestLimit: number,
    data: HomeDashboardResponse
): void {
    if (typeof window === 'undefined') return;

    const store = readStore();
    store[queryCacheKey(teamId, tz, topPicksLimit, latestLimit)] = {
        savedAt: Date.now(),
        data,
    };
    writeStore(store);
}

export function clearHomeDashboardCache(activeTeamId?: string | null): void {
    if (typeof window === 'undefined') return;

    if (!activeTeamId) {
        localStorage.removeItem(CACHE_PREFIX);
        return;
    }

    const prefix = `${activeTeamId}|`;
    const store = readStore();
    let changed = false;

    for (const key of Object.keys(store)) {
        if (key.startsWith(prefix)) {
            delete store[key];
            changed = true;
        }
    }

    if (changed) writeStore(store);
}
