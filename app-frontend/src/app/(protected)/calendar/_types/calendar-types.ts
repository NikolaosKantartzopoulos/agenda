
/** Basic branded ids (UUIDs as strings) */
export type UUID = string;

export type TeamId = UUID;
export type EventSeriesId = UUID;
export type EventEntryId = UUID;

/* API error */

export type Severity = 'info' | 'warning' | 'error';

export type ApiError = {
    code: string; // e.g. "event_not_found"
    message: string;
    severity?: Severity;
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

/* CALENDAR DTOs */

export type EventEntrySeriesDto = {
    eventSeriesId: EventSeriesId;
    teamId: TeamId;
    seriesTitle: string;
    createdAt: string;
    updatedAt: string;
    /** Present on GET /calendar/series responses */
    eventCount?: number;
};

export type UpdateEventRequest = {
    eventTitle?: string;
    eventDateTime?: string | null;
    endDateTime?: string | null;
    notifyDateTime?: string | null;
    note?: string | null;
    locationLabel?: string | null;
    markedForDeletion?: boolean;
    /** When true, this save does not email the rest of the team. */
    suppressTeamEmail?: boolean;
};

/** Event entry (matches EventEntry) */
export type EventEntryDto = {
    eventEntryId: EventEntryId;
    eventSeriesId: EventSeriesId;
    eventTitle: string;
    eventDateTime: string;       // ISO instant
    endDateTime: string | null;
    notifyDateTime: string | null;
    note: string | null;
    locationLabel: string | null;
    markedForDeletion: boolean;
    createdAt: string;
    updatedAt: string;
    participantUsernames?: string[];
};

/* REQUEST DTOs */

export type CreateEventSeriesRequest = {
    seriesTitle: string;
};

export type UpdateEventSeriesRequest = {
    seriesTitle?: string;
};

export type CreateEventEntryRequest = {
    eventSeriesId?: EventSeriesId | null;
    eventTitle: string;
    eventDateTime: string;          // ISO
    endDateTime?: string | null;    // ISO or null
    notifyDateTime?: string | null; // ISO or null
    note?: string | null;
    locationLabel?: string | null;
    markedForDeletion?: boolean;
    /** When true, this save does not email the rest of the team. */
    suppressTeamEmail?: boolean;
};

export type UpdateEventEntryRequest = {
    eventTitle?: string;
    eventDateTime?: string;          // ISO
    endDateTime?: string | null;     // ISO or null
    notifyDateTime?: string | null;  // ISO or null
    note?: string | null;
    locationLabel?: string | null;
    markedForDeletion?: boolean;
    /** When true, this save does not email the rest of the team. */
    suppressTeamEmail?: boolean;
};

export type EventSeriesDto = {
    eventSeriesId: EventSeriesId;
    teamId: TeamId;
    seriesTitle: string;
    createdAt: string;   // ISO instant
    updatedAt: string;   // ISO instant
    /** Total events in this series (from GET /calendar/series) */
    eventCount?: number;
};


/* Query Helpers */

export type PastEntriesFilter = 'false' | 'true' | 'only';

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
