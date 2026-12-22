import { translate as tr } from '@/i18n/translate';
// shared error types + normalizers

export type ApiErrorPayload = {
    status?: number;
    error?: string;                 // legacy keyword: "bad_request" | "conflict" | ...
    code?: string;                  // domain code, e.g. "team_already_exists"
    message?: string;               // human message (legacy or normalized from RFC 9457 detail)
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
    traceId?: string;
    path?: string;
};

export type NormalizedApiError = {
    httpStatus: number;
    code: string;                   // stable programmatic code
    message: string;                // text safe for user toast
    severity: "info" | "warning" | "error";
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

const FALLBACK_MESSAGE = tr("Request could not be processed");

export type DefaultMessageRegistry = Record<string, string>;

/**
 * Maps RFC 9457 ProblemDetail (or legacy flat envelope) to {@link ApiErrorPayload}.
 */
export function apiErrorPayloadFromBody(json: unknown): ApiErrorPayload {
    if (!json || typeof json !== "object") {
        return {};
    }
    const p = json as Record<string, unknown>;

    const errorCode = typeof p.errorCode === "string" ? p.errorCode : undefined;
    const code = errorCode ?? (typeof p.code === "string" ? p.code : undefined);
    const message =
        typeof p.detail === "string"
            ? p.detail
            : typeof p.message === "string"
              ? p.message
              : undefined;

    return {
        status: typeof p.status === "number" ? p.status : undefined,
        error: typeof p.error === "string" ? p.error : undefined,
        code,
        message,
        fieldErrors: isStringRecord(p.fieldErrors) ? p.fieldErrors : undefined,
        meta: isRecord(p.meta) ? p.meta : undefined,
        traceId: typeof p.traceId === "string" ? p.traceId : undefined,
        path:
            typeof p.instance === "string"
                ? p.instance
                : typeof p.path === "string"
                  ? p.path
                  : undefined,
    };
}

function isStringRecord(v: unknown): v is Record<string, string> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function pickMessage(
    payload: ApiErrorPayload,
    registry?: DefaultMessageRegistry
): string {
    if (payload?.message) return payload.message;
    const code = payload?.code || payload?.error;
    if (code && registry && registry[code]) return registry[code];
    return FALLBACK_MESSAGE;
}

export function normalizeApiError(
    status: number,
    payload: unknown,
    registry?: DefaultMessageRegistry
): NormalizedApiError {
    const p = apiErrorPayloadFromBody(payload);

    const code =
        p.code ||
        p.error ||
        "unknown_error";

    const message = pickMessage(p, registry);

    const severity: NormalizedApiError["severity"] =
        status >= 500 ? "error" : status >= 400 ? "warning" : "info";

    return {
        httpStatus: status,
        code,
        message,
        severity,
        fieldErrors: p.fieldErrors,
        meta: p.meta,
    };
}

export async function readErrorResponse(
    res: Response,
    registry?: DefaultMessageRegistry
): Promise<NormalizedApiError> {
    let json: unknown = null;
    try {
        json = await res.json();
    } catch {
        // body not JSON
    }
    return normalizeApiError(res.status, json, registry);
}

/** Stable API error shape for route `_types` and hooks (notes, recipes, etc.). */
export type ModuleApiError = {
    code: string;
    message: string;
    severity?: NormalizedApiError['severity'];
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

export function apiErrorFromUnknown(err: unknown): ModuleApiError {
    const normalized = normalizedFromUnknown(err);
    return {
        code: normalized.code,
        message: normalized.message,
        severity: normalized.severity,
        fieldErrors: normalized.fieldErrors,
        meta: normalized.meta,
    };
}

export function normalizedFromUnknown(err: unknown): NormalizedApiError {
    if (err && typeof err === "object" && "api" in err) {
        const api = (err as { api?: NormalizedApiError }).api;
        if (api) return api;
    }
    if (err instanceof Error) {
        return normalizeApiError(0, { message: err.message, code: "unknown_error" });
    }
    return normalizeApiError(0, { code: "unknown_error", message: FALLBACK_MESSAGE });
}

export type UiErrorShape = {
    title: string;
    description?: string;
    fieldErrors?: Record<string, string>;
};

export function mapValidationUiError(err: NormalizedApiError): UiErrorShape & {
    severity: NormalizedApiError["severity"];
} {
    const fieldErrors = err.fieldErrors;
    const hasFieldErrors = !!fieldErrors && Object.keys(fieldErrors).length > 0;
    const description = hasFieldErrors
        ? Object.entries(fieldErrors)
              .map(([field, msg]) => (field === "request" ? msg : `${field}: ${msg}`))
              .join("; ")
        : err.message && err.message !== "Validation failed"
          ? err.message
          : undefined;

    return {
        title: tr("Validation failed"),
        description,
        severity: err.severity,
        ...(hasFieldErrors ? { fieldErrors } : {}),
    };
}

export function formatMappedError<T extends UiErrorShape>(
    mapFn: (err: NormalizedApiError) => T,
    err: unknown
): string {
    const ui = mapFn(normalizedFromUnknown(err));
    return ui.description ? `${ui.title} — ${ui.description}` : ui.title;
}
