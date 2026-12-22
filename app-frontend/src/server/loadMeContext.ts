import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { MeContextDto } from '@/contexts/me-types';
import { safeNext } from '@/lib/auth/safeNext';
import { resolveApiBaseFromHeaders } from '@/lib/auth/resolveApiBase';
import { buildCookieHeader } from '@/server/authCookies';

async function fetchMeContext(cookieHeader: string): Promise<Response> {
    const apiBase = await resolveApiBaseFromHeaders();
    return fetch(`${apiBase}/v1/auth/me/context`, {
        method: 'GET',
        headers: {
            cookie: cookieHeader,
            accept: 'application/json',
        },
        cache: 'no-store',
    });
}

/** Loads me context from cookies (read-only — no cookie writes in Server Components). */
export async function loadMeContext(): Promise<MeContextDto | null> {
    const store = await cookies();
    const hasAccess = Boolean(store.get('access_token')?.value);
    const hasRefresh = Boolean(store.get('refresh_token')?.value);
    if (!hasAccess && !hasRefresh) return null;

    const res = await fetchMeContext(await buildCookieHeader());

    if (res.status === 401 || res.status === 403) return null;
    if (!res.ok) return null;

    return res.json() as Promise<MeContextDto>;
}

/** Loads me context or redirects via refresh-session / login. */
export async function loadMeContextOrRedirect(loginNext: string): Promise<MeContextDto> {
    const me = await loadMeContext();
    if (me) return me;

    const store = await cookies();
    const next = encodeURIComponent(safeNext(loginNext));

    if (store.get('refresh_token')?.value) {
        // console.info(`[loadMeContext] me/context unavailable, redirecting to refresh-session next=${next}`);
        redirect(`/api/auth/refresh-session?next=${next}`);
    }

    // console.info(`[loadMeContext] no refresh cookie, redirecting to login next=${next}`);
    redirect(`/auth/login?next=${next}`);
}
