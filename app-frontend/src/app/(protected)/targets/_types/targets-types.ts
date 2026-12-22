/** Basic branded ids (UUIDs as strings) */
export type UUID = string;

export type TeamId = UUID;
export type TargetId = UUID;
export type UserId = string; // backend username

/* API error */

export type Severity = 'info' | 'warning' | 'error';

export type ApiError = {
    code: string; // e.g. "target_not_found"
    message: string;
    severity?: Severity;
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

/* TARGET DTOs */

export type TargetPeriod = 'DAILY' | 'LONG_TERM';

/** @deprecated Legacy rows only; not shown in the UI. */
export type DeprecatedTargetPeriod = 'WEEKLY';

export interface TargetDto {
    id: TargetId;
    description: string;
    period: TargetPeriod | DeprecatedTargetPeriod;
    emoji: string;
    /**
     * ISO dates 'YYYY-MM-DD'
     * DAILY -> each successful day
     * LONG_TERM -> 0 or 1 completion dates
     */
    successDates: string[];
    /** Set when a long-term goal is marked failed (ISO datetime). */
    failedAt?: string | null;
}

/* REQUEST DTOs */

export type CreateTargetRequest = {
    description: string;
    /** Backend accepts "daily" or "longterm" (case-insensitive). */
    period: 'daily' | 'longterm' | 'DAILY' | 'LONG_TERM';
    emoji?: string; // optional, backend will default to 🏆 if empty
};

export type UpdateTargetDescriptionRequest = {
    description: string;
};

export type UpdateTargetEmojiRequest = {
    emoji?: string | null;
};

/* Query Helpers */

export type WithLoading<T> = {
    data: T | null;
    loading: boolean;
    error: string | null;
};

/** Narrow type guard helpers */
export const isUUID = (v: unknown): v is UUID =>
    typeof v === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v as string);

export const isApiError = (x: any): x is ApiError =>
    x && typeof x === 'object' && typeof x.code === 'string' && typeof x.message === 'string';
