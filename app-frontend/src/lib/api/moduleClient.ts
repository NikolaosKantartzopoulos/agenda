import { translate as tr } from '@/i18n/translate';
import { apiFetch } from '@/lib/apiFetch';
import { normalizeApiError, type ModuleApiError } from '@/lib/errors/errorCore';

export type ModuleReqInit = Omit<RequestInit, 'body'> & { body?: unknown; signal?: AbortSignal };

export function moduleJsonHeaders(init?: ModuleReqInit): HeadersInit {
    return {
        Accept: 'application/json, application/problem+json',
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
    };
}

async function parseSuccessBody<T>(res: Response): Promise<T> {
    if (res.status === 204) {
        return undefined as unknown as T;
    }

    const text = await res.text();
    if (!text) {
        return undefined as unknown as T;
    }

    try {
        return JSON.parse(text) as T;
    } catch {
        throw new Error(tr("Received non-JSON response from server"));
    }
}

function throwModuleError(res: Response, payload: unknown): never {
    const normalized = normalizeApiError(res.status, payload);
    const err = new Error(normalized.message || tr("Request failed ({0})", [res.status])) as Error & {
        api?: ModuleApiError;
        httpStatus?: number;
    };
    err.httpStatus = res.status;
    err.api = {
        code: normalized.code,
        message: normalized.message,
        severity: normalized.severity,
        fieldErrors: normalized.fieldErrors,
        meta: normalized.meta,
    };
    throw err;
}

async function handleResponse<T>(res: Response): Promise<T> {
    if (res.ok) {
        return parseSuccessBody<T>(res);
    }

    let payload: unknown;
    try {
        payload = await res.json();
    } catch {
        // fall through to generic error
    }
    throwModuleError(res, payload);
}

/** Typed JSON fetch for route `_api` modules — delegates auth/refresh to `apiFetch`. */
export async function moduleFetch<T>(url: string, init?: ModuleReqInit): Promise<T> {
    const res = await apiFetch(url, {
        method: init?.method ?? 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: moduleJsonHeaders(init),
        body: init?.body != null ? JSON.stringify(init.body) : undefined,
        signal: init?.signal,
    });
    return handleResponse<T>(res);
}
