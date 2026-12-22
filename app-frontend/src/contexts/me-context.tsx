'use client';

import { translate as tr } from '@/i18n/translate';
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import toast from 'react-hot-toast';
import { apiFetch, API_BASE } from '@/lib/apiFetch';

// Types
export type TeamRole = 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';

/** Team membership lifecycle */
export type MembershipStatus = 'INVITED' | 'ACTIVE' | 'DECLINED' | 'REMOVED';

/** Lightweight team item for the user's team list */
export type TeamPublicInfoDto = {
    teamId: string;        // UUID
    teamName: string;
    role: TeamRole;
    /** status of this membership (optional for back-compat) */
    status?: MembershipStatus;
};

export type CurrentUserDto = {
    username: string;
    displayName: string | null;
    email: string | null;
    timezone: string;
    fitnessActive: boolean;
    primaryColorHex?: string | null;
    secondaryColorHex?: string | null;
    /** All teams this user is a member of (can include INVITED, ACTIVE, etc.) */
    teams?: TeamPublicInfoDto[];
};

/** Membership status for per-member status pills. */
export type TeamMemberDto = CurrentUserDto & {
    role: TeamRole;
    status?: MembershipStatus;
};

export type CurrentTeamDto = {
    teamId: string;
    teamName: string;
    currentUserRole: TeamRole;
    teamMembers: TeamMemberDto[];
};

export type MeContextDto = {
    currentUser: CurrentUserDto;
    currentTeam?: CurrentTeamDto | null;
};

type MeContextValue = {
    userContextData: MeContextDto | null;
    loading: boolean;
    error: string | null;
    refresh: (options?: { silent?: boolean }) => Promise<void>;
    setOptimisticUser: (patch: Partial<CurrentUserDto>) => void;
    clear: () => void;
    setFromSSR?: (me: MeContextDto | null) => void;
    activeTeamId: string | null;
    isLoaded: boolean;
    isAuthenticated: boolean;
};

type MeProviderProps = {
    children: React.ReactNode;
    initialData?: MeContextDto | null; // if SSR injects
};

const MeContext = createContext<MeContextValue | undefined>(undefined);


// Small helpers: cache to localStorage
const CACHE_KEY = 'me.ctx.v1';

function loadCache(): MeContextDto | null {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as MeContextDto;
    } catch {
        return null;
    }
}

function saveCache(me: MeContextDto | null) {
    try {
        if (!me) {
            localStorage.removeItem(CACHE_KEY);
            return;
        }
        localStorage.setItem(CACHE_KEY, JSON.stringify(me));
    } catch {
        // ignore quota/JSON errors
    }
}

async function fetchMe(): Promise<MeContextDto> {
    // IMPORTANT: use apiFetch so a 401 triggers a single refresh-then-retry
    const res = await apiFetch(`${API_BASE}/v1/auth/me/context`, { cache: 'no-store' });
    return res.json();
}

// Provider
export function MeProvider({ children, initialData }: MeProviderProps) {
    const mountedRef = useRef(true);
    const initialDataRef = useRef(initialData);
    initialDataRef.current = initialData;

    // SSR → localStorage → null
    const [userContextData, setUserContextData] = useState<MeContextDto | null>(() => {
        if (typeof initialData !== 'undefined') return initialData;
        if (typeof window !== 'undefined') {
            return loadCache();
        }
        return null;
    });
    const [loading, setLoading] = useState<boolean>(typeof initialData === 'undefined');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    // hydrate from SSR; fetch only when server sent nothing
    useEffect(() => {
        if (typeof initialData !== 'undefined') {
            setUserContextData(initialData);
            setLoading(false);
            setError(null);
            if (initialData) saveCache(initialData);
            return;
        }

        // Defer one frame so RSC props can arrive before we hit /auth/me/context again.
        const frameId = requestAnimationFrame(() => {
            if (typeof initialDataRef.current !== 'undefined') return;

            const hadWarmCache = typeof window !== 'undefined' && !!loadCache();
            if (!hadWarmCache) setLoading(true);
            setError(null);

            void (async () => {
                try {
                    const json = await fetchMe();
                    if (!mountedRef.current) return;
                    setUserContextData(json);
                    saveCache(json);
                } catch (e: any) {
                    if (!mountedRef.current) return;

                    if (e?.status && e.status !== 401 && e.status !== 403) {
                        const msg = e?.message || tr("Failed to load user context");
                        setError(msg);
                        toast.error(msg);
                    } else {
                        setError(null);
                    }
                } finally {
                    if (mountedRef.current) setLoading(false);
                }
            })();
        });

        return () => cancelAnimationFrame(frameId);
    }, [initialData]);

    const refresh = useCallback(async (options?: { silent?: boolean }) => {
        const silent = options?.silent ?? false;
        if (!silent) setLoading(true);
        setError(null);
        try {
            const json = await fetchMe();
            if (!mountedRef.current) return;
            setUserContextData(json);
            saveCache(json);
        } catch (e: any) {
            if (!mountedRef.current) return;

            if (e?.status && e.status !== 401 && e.status !== 403) {
                const msg = e?.message || tr("Failed to refresh user context");
                setError(msg);
                toast.error(msg);
            } else {
                // If refresh failed due to auth, apiFetch will have redirected already.
                setError(null);
            }
        } finally {
            if (!silent && mountedRef.current) setLoading(false);
        }
    }, []);

    // Background refresh on focus — must not flip `loading` or form pages remount and lose edits.
    useEffect(() => {
        if (!userContextData?.currentUser) return;
        const onFocus = () => void refresh({ silent: true });
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, [userContextData, refresh]);

    const setOptimisticUser = useCallback((patch: Partial<CurrentUserDto>) => {
        setUserContextData((prev) => {
            if (!prev) return prev;
            const next: MeContextDto = { ...prev, currentUser: { ...prev.currentUser, ...patch } };
            saveCache(next);
            return next;
        });
    }, []);

    const clear = useCallback(() => {
        setUserContextData(null);
        setError(null);
        setLoading(false);
        saveCache(null);
    }, []);

    const setFromSSR = useCallback((me: MeContextDto | null) => {
        setUserContextData(me);
        setError(null);
        setLoading(false);
        saveCache(me);
    }, []);

    const activeTeamId = useMemo(() => {
        const current = userContextData?.currentTeam?.teamId;
        if (current) return current;
        const fromList = userContextData?.currentUser?.teams?.find(
            (t) => t.status === 'ACTIVE'
        )?.teamId;
        return fromList ?? null;
    }, [userContextData]);

    const isLoaded = !loading; // boot is done, regardless of JWT / auth success
    const isAuthenticated = !!userContextData?.currentUser;

    const value = useMemo<MeContextValue>(
        () => ({
            userContextData,
            loading,
            error,
            refresh,
            setOptimisticUser,
            clear,
            setFromSSR,
            activeTeamId,
            isLoaded,
            isAuthenticated
        }),
        [userContextData, loading, error, refresh, setOptimisticUser, clear, setFromSSR]
    );

    return <MeContext.Provider value={value}>{children}</MeContext.Provider>;
}

export function useMeContext() {
    const ctx = useContext(MeContext);
    if (!ctx) throw new Error('useMeContext must be used within a MeProvider');
    return ctx;
}
