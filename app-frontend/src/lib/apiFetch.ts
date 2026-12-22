import { translate as tr } from '@/i18n/translate';
import { readErrorResponse, type NormalizedApiError } from '@/lib/errors/errorCore';

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

let isRefreshing = false;
let waiters: Array<(ok: boolean) => void> = [];

export class LoginRequiredError extends Error {
    status = 401 as const;
    api: NormalizedApiError;
    constructor(message = tr("You need to sign in.")) {
        super(message);
        this.name = 'LoginRequiredError';
        this.api = { httpStatus: 401, code: 'unauthorized', message, severity: 'warning' };
    }
}

export class ForbiddenError extends Error {
    status = 403 as const;
    api: NormalizedApiError;
    constructor(api?: NormalizedApiError) {
        const normalized =
            api ??
            ({ httpStatus: 403, code: 'forbidden', message: tr("Access is denied."), severity: 'warning' } as const);
        super(normalized.message);
        this.name = 'ForbiddenError';
        this.api = normalized;
    }
}

/** Single-flight refresh. Returns false when the session cannot be rotated. */
export async function refreshOnce(): Promise<boolean> {
    if (isRefreshing) {
        return new Promise<boolean>((resolve) => waiters.push(resolve));
    }
    isRefreshing = true;
    let ok = false;
    try {
        const res = await fetch(`${API_BASE}/v1/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
            headers: { Accept: 'application/json' },
            cache: 'no-store',
        });
        ok = res.ok;
        // if (ok) {
        //     console.info(`[auth] refresh ok status=${res.status}`);
        // } else {
        //     console.warn(`[auth] refresh failed status=${res.status}`);
        // }
    } catch {
        ok = false;
        // console.warn('[auth] refresh request error', err);
    } finally {
        isRefreshing = false;
        waiters.forEach((w) => w(ok));
        waiters = [];
    }
    return ok;
}

export async function apiFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    const opts: RequestInit = {
        credentials: 'include',
        ...init,
        headers: {
            Accept: 'application/json, application/problem+json, text/plain, */*',
            ...(init?.headers || {}),
        },
        cache: 'no-store',
    };

    const urlStr = String(input);
    const isRefreshCall = urlStr.includes('/v1/auth/refresh');

    let res = await fetch(input, opts);

    // 403 is authorization, not a stale access token — do not rotate on it.
    if (!isRefreshCall && res.status === 401) {
        const refreshed = await refreshOnce();
        if (!refreshed) {
            throw new LoginRequiredError();
        }
        res = await fetch(input, opts);
    }

    if (res.status === 401) throw new LoginRequiredError();

    if (!res.ok) {
        const normalized = await readErrorResponse(res);
        const err = new Error(normalized.message) as Error & { api?: NormalizedApiError };
        err.api = normalized;
        throw err;
    }

    return res;
}
