import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';
import { todayIso } from '@/app/(protected)/health/_utils/dateHelpers';
import { moduleFetch } from '@/lib/api/moduleClient';
import {
    type ApiError,
    type TargetDto,
    type TargetId,
    type TeamId,
    type UserId,
    type CreateTargetRequest,
    type UpdateTargetDescriptionRequest,
    type UpdateTargetEmojiRequest,
} from '../_types/targets-types';


/* URL builder */

function baseUrl(_teamId: TeamId, _userId: UserId): string {
    return `${API_BASE}/v1/targets`;
}

/* Read Api */

/**
 * Get all targets for a (team, user).
 *  - optional period: "daily" | "longterm" | "DAILY" | "LONG_TERM"
 *  - optional dateFrom: "yyyy-MM-dd" (if omitted, backend uses last 30 days)
 */
/**
 * Long-term goals marked as failed (not shown on the main goals list).
 */
export async function getFailedTargets(teamId: TeamId, userId: UserId, opts?: { signal?: AbortSignal }) {
    const url = `${baseUrl(teamId, userId)}/failed`;
    return moduleFetch<TargetDto[]>(url, { signal: opts?.signal });
}

export async function getCompletedTargets(
    teamId: TeamId,
    userId: UserId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${baseUrl(teamId, userId)}/completed`;
    return moduleFetch<TargetDto[]>(url, { signal: opts?.signal });
}

export async function getTargets(
    teamId: TeamId,
    userId: UserId,
    opts?: {
        period?: 'daily' | 'longterm' | 'DAILY' | 'LONG_TERM';
        dateFrom?: string; // yyyy-MM-dd
        signal?: AbortSignal;
    }
) {
    const params = new URLSearchParams();
    if (opts?.period) params.set('period', opts.period);
    if (opts?.dateFrom) params.set('dateFrom', opts.dateFrom);

    const qs = params.toString();
    const url = `${baseUrl(teamId, userId)}${qs ? `?${qs}` : ''}`;

    return moduleFetch<TargetDto[]>(url, { signal: opts?.signal });
}

/**
 * Get a single target by id.
 */
export async function getTarget(
    teamId: TeamId,
    userId: UserId,
    targetId: TargetId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(targetId)}`;
    return moduleFetch<TargetDto>(url, { signal: opts?.signal });
}

/* Write Api */

/**
 * Create a new target.
 * Body: { description, period, emoji? }
 */
export async function createTarget(
    teamId: TeamId,
    userId: UserId,
    payload: CreateTargetRequest
) {
    const url = baseUrl(teamId, userId);
    return moduleFetch<TargetDto>(url, {
        method: 'POST',
        body: payload,
    });
}

/**
 * Mark a target as complete for today.
 *  - DAILY     -> adds the given date (or today)
 *  - LONG_TERM -> sets single completion date
 */
export async function markTargetComplete(
    teamId: TeamId,
    userId: UserId,
    targetId: TargetId,
    dateIso?: string // optional override for tests
) {
    const effectiveDate = dateIso ?? todayIso();
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(
        targetId
    )}/complete?date=${encodeURIComponent(effectiveDate)}`;

    return moduleFetch<TargetDto>(url, {
        method: 'POST',
    });
}

/**
 * Remove a success date from a target.
 * date must be "yyyy-MM-dd"
 */
export async function removeTargetDate(
    teamId: TeamId,
    userId: UserId,
    targetId: TargetId,
    date: string
) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(
        targetId
    )}/dates/${encodeURIComponent(date)}`;
    return moduleFetch<TargetDto>(url, {
        method: 'DELETE',
    });
}

/**
 * Update target description.
 */
export async function updateTargetDescription(
    teamId: TeamId,
    userId: UserId,
    targetId: TargetId,
    payload: UpdateTargetDescriptionRequest
) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(targetId)}/description`;
    return moduleFetch<TargetDto>(url, {
        method: 'PATCH',
        body: payload,
    });
}

/**
 * Update target emoji.
 */
export async function updateTargetEmoji(
    teamId: TeamId,
    userId: UserId,
    targetId: TargetId,
    payload: UpdateTargetEmojiRequest
) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(targetId)}/emoji`;
    return moduleFetch<TargetDto>(url, {
        method: 'PATCH',
        body: payload,
    });
}

/**
 * Delete a target row.
 */
/**
 * Mark a long-term goal as failed (moves it to the failed goals list).
 */
export async function markTargetFailed(teamId: TeamId, userId: UserId, targetId: TargetId) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(targetId)}/fail`;
    return moduleFetch<TargetDto>(url, { method: 'POST' });
}

export async function deleteTarget(teamId: TeamId, userId: UserId, targetId: TargetId) {
    const url = `${baseUrl(teamId, userId)}/${encodeURIComponent(targetId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/* Helpers */

/**
 * Same pattern as notes: safe wrapper that returns [data, apiError]
 */
export async function tryCall<T>(fn: Promise<T>): Promise<[T | null, ApiError | null]> {
    try {
        const data = await fn;
        return [data, null];
    } catch (e: unknown) {
        const api = (e as { api?: ApiError })?.api;
        return [
            null,
            api ?? {
                code: 'unknown',
                message: e instanceof Error ? e.message : tr("Unknown error"),
            },
        ];
    }
}
