import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import {
    type ApiError,
    type EventEntryDto,
    type EventEntrySeriesDto,
    type CreateEventSeriesRequest,
    type UpdateEventSeriesRequest,
    type CreateEventEntryRequest,
    type UpdateEventEntryRequest,
    type TeamId,
    type EventSeriesId,
    type EventEntryId,
    type PastEntriesFilter,
    EventSeriesDto, UpdateEventRequest,
} from '../_types/calendar-types';


/* Read Api */

export async function getCalendarSeries(
    teamId: TeamId,
    opts?: {
        userId?: string;
        pastEntries?: 'true' | 'false' | 'only'; // mirrors controller
        includes?: string;
        signal?: AbortSignal;
    }
) {
    const params = new URLSearchParams();

    if (opts?.userId) params.set('userId', opts.userId);
    if (opts?.pastEntries) params.set('pastEntries', opts.pastEntries);
    if (opts?.includes) params.set('includes', opts.includes);

    const qs = params.toString();
    const url = `${API_BASE}/v1/calendar/series${qs ? `?${qs}` : ''}`;

    return moduleFetch<EventSeriesDto[]>(url, { signal: opts?.signal });
}

export async function getCalendarEventsByEventTime(
    teamId: TeamId,
    opts?: {
        userId?: string;
        pastEntries?: 'true' | 'false' | 'only';
        includes?: string;
        signal?: AbortSignal;
    }
) {
    const params = new URLSearchParams();

    if (opts?.userId) params.set('userId', opts.userId);
    if (opts?.pastEntries) params.set('pastEntries', opts.pastEntries);
    if (opts?.includes) params.set('includes', opts.includes);

    const qs = params.toString();
    const url = `${API_BASE}/v1/calendar/events/by-event-time${qs ? `?${qs}` : ''}`;

    return moduleFetch<EventEntryDto[]>(url, { signal: opts?.signal });
}

export async function getCalendarEventsByNotifyTime(
    teamId: TeamId,
    opts?: { userId?: string; pastEntries?: PastEntriesFilter; includes?: string; signal?: AbortSignal }
) {
    const params = new URLSearchParams();
    if (opts?.userId) params.set('userId', opts.userId);
    if (opts?.pastEntries) params.set('pastEntries', opts.pastEntries);
    if (opts?.includes) params.set('includes', opts.includes);

    const qp = params.toString();
    const url = `${API_BASE}/v1/calendar/events/by-notify-time${
        qp ? `?${qp}` : ''
    }`;
    return moduleFetch<EventEntryDto[]>(url, { signal: opts?.signal });
}

/* Write Api */

// Series

export async function createEventSeries(payload: CreateEventSeriesRequest) {
    const url = `${API_BASE}/v1/calendar/event-series`;
    // seriesTitle only; teamId in body is ignored
    return moduleFetch<EventEntrySeriesDto>(url, {
        method: 'POST',
        body: { seriesTitle: payload.seriesTitle },
    });
}

export async function updateEventSeries(teamId: TeamId, seriesId: EventSeriesId, payload: UpdateEventSeriesRequest) {
    const url = `${API_BASE}/v1/calendar/event-series/${encodeURIComponent(seriesId)}`;
    return moduleFetch<EventEntrySeriesDto>(url, { method: 'PATCH', body: payload });
}

export async function deleteEventSeries(teamId: TeamId, seriesId: EventSeriesId) {
    const url = `${API_BASE}/v1/calendar/event-series/${encodeURIComponent(seriesId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/** Deletes every series in the team that has zero events. */
export async function deleteAllEmptyEventSeries(teamId: TeamId): Promise<{ deletedCount: number }> {
    const url = `${API_BASE}/v1/calendar/event-series/empty`;
    return moduleFetch<{ deletedCount: number }>(url, { method: 'DELETE' });
}

// Events

export async function createEventEntry(payload: CreateEventEntryRequest) {
    // POST /events — eventSeriesId goes in the body, not the URL
    const url = `${API_BASE}/v1/calendar/events`;

    // Omit eventSeriesId to let the backend assign or create the default "To do" series
    const body = {
        eventSeriesId: payload.eventSeriesId ?? null,
        eventTitle: payload.eventTitle,
        eventDateTime: payload.eventDateTime,
        notifyDateTime: payload.notifyDateTime ?? null,
        note: payload.note ?? null,
        locationLabel: payload.locationLabel ?? null,
        ...(payload.suppressTeamEmail ? { suppressTeamEmail: true } : {}),
    };

    return moduleFetch<EventEntryDto>(url, { method: 'POST', body });
}


export async function updateEvent(
    teamId: TeamId,
    eventEntryId: EventEntryId,
    payload: UpdateEventRequest,
) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(eventEntryId)}`;
    return moduleFetch<EventEntryDto>(url, { method: 'PATCH', body: payload });
}

export async function deleteEventEntry(teamId: TeamId, eventEntryId: EventEntryId) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(eventEntryId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

// Participants

export async function addEventParticipant(teamId: TeamId, eventEntryId: EventEntryId, username: string) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(
        eventEntryId
    )}/participants/${encodeURIComponent(username)}`;
    await moduleFetch<void>(url, { method: 'POST' });
}

export async function removeEventParticipant(teamId: TeamId, eventEntryId: EventEntryId, username: string) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(
        eventEntryId
    )}/participants/${encodeURIComponent(username)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

export async function transferEventToSeries(
    teamId: TeamId,
    eventEntryId: EventEntryId,
    targetSeriesId: EventSeriesId
) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(
        eventEntryId
    )}/transfer-to-series/${encodeURIComponent(targetSeriesId)}`;

    return moduleFetch<EventEntryDto>(url, { method: 'PATCH' });
}

/* Helpers */

export async function tryCall<T>(fn: Promise<T>): Promise<[T | null, ApiError | null]> {
    try {
        const data = await fn;
        return [data, null];
    } catch (e: any) {
        return [null, (e?.api as ApiError) ?? { code: 'unknown', message: e?.message ?? tr("Unknown error") }];
    }
}

export async function getCalendarEvent(
    teamId: TeamId,
    eventEntryId: EventEntryId,
    opts?: { signal?: AbortSignal },
) {
    const url = `${API_BASE}/v1/calendar/events/${encodeURIComponent(eventEntryId)}`;
    return moduleFetch<EventEntryDto>(url, { signal: opts?.signal });
}
