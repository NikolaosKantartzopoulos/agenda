/** Basic branded ids (UUIDs as strings) */
export type UUID = string;

export type TeamId = UUID;
export type NoteEntryId = UUID;
export type NoteFolderId = UUID;

/* API error */

export type Severity = 'info' | 'warning' | 'error';

export type ApiError = {
    code: string; // e.g. "note_not_found"
    message: string;
    severity?: Severity;
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

/* NOTES DTOs */

export interface NoteEntryDto {
    uuid: string;
    title: string;
    body: string | null;
    teamWideVisibility: boolean;
    archived: boolean;
    primaryFolderUuid: string | null;
    primaryFolderTitle: string | null;
    updatedAt: string;
}

export type NoteFolderDto = {
    uuid: NoteFolderId;
    title: string;
    teamId: TeamId;
    createdAt: string; // ISO
    updatedAt: string; // ISO
};

/* REQUEST DTOs */

export type CreateNoteRequest = {
    title: string;
    body?: string | null;
    teamWideVisibility?: boolean; // defaults to true server-side
};

export type UpdateNoteRequest = {
    title?: string;
    body?: string | null;
    teamWideVisibility?: boolean;
};

export type CreateNoteInFolderRequest = CreateNoteRequest;

export type CreateFolderRequest = {
    title: string;
};

export type UpdateFolderTitleRequest = {
    title: string;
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
