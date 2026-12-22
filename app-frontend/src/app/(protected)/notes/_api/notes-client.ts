import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import {
    type ApiError,
    type NoteEntryDto,
    type NoteFolderDto,
    type TeamId,
    type NoteEntryId,
    type NoteFolderId,
    type CreateNoteRequest,
    type UpdateNoteRequest,
    type CreateNoteInFolderRequest,
    type CreateFolderRequest,
    type UpdateFolderTitleRequest,
} from '../_types/notes-types';


/* Read Api */

/**
 * Get all notes for a team.
 * userOnly = true --> only notes with teamWideVisibility == false
 * userOnly = false (default) --> all notes
 */
export async function getNotes(
    teamId: TeamId,
    opts?: {
        userOnly?: boolean;
        signal?: AbortSignal;
    }
) {
    const params = new URLSearchParams();
    if (opts?.userOnly != null) params.set('userOnly', String(opts.userOnly));

    const qs = params.toString();
    const url = `${API_BASE}/v1/notes${qs ? `?${qs}` : ''}`;

    return moduleFetch<NoteEntryDto[]>(url, { signal: opts?.signal });
}

/**
 * Get a single note by id.
 */
export async function getNote(
    teamId: TeamId,
    noteId: NoteEntryId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${API_BASE}/v1/notes/${encodeURIComponent(
        noteId
    )}`;
    return moduleFetch<NoteEntryDto>(url, { signal: opts?.signal });
}

/**
 * Get all notes of a folder.
 */
export async function getNotesOfFolder(
    teamId: TeamId,
    folderId: NoteFolderId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${API_BASE}/v1/notes/folders/${encodeURIComponent(folderId)}/notes`;
    return moduleFetch<NoteEntryDto[]>(url, { signal: opts?.signal });
}

/* Write Api */

/** Create note + folder (folder title = note title). */
export async function createNoteWithOwnFolder(
    teamId: TeamId,
    payload: CreateNoteRequest
) {
    const url = `${API_BASE}/v1/notes`;
    return moduleFetch<NoteEntryDto>(url, {
        method: 'POST',
        body: payload,
    });
}

/** Create note in existing folder. */
export async function createNoteInFolder(
    teamId: TeamId,
    folderId: NoteFolderId,
    payload: CreateNoteInFolderRequest
) {
    const url = `${API_BASE}/v1/notes/folders/${encodeURIComponent(folderId)}/notes`;
    return moduleFetch<NoteEntryDto>(url, {
        method: 'POST',
        body: payload,
    });
}

/** Create empty folder. */
export async function createEmptyFolder(
    teamId: TeamId,
    payload: CreateFolderRequest
) {
    const url = `${API_BASE}/v1/notes/folders`;
    return moduleFetch<NoteFolderDto>(url, {
        method: 'POST',
        body: payload,
    });
}

/** Update full note (all fields). */
export async function updateNote(
    teamId: TeamId,
    noteId: NoteEntryId,
    payload: UpdateNoteRequest
) {
    const url = `${API_BASE}/v1/notes/${encodeURIComponent(
        noteId
    )}`;
    return moduleFetch<NoteEntryDto>(url, {
        method: 'PUT',
        body: payload,
    });
}

/** Update folder title only. */
export async function updateFolderTitle(
    teamId: TeamId,
    folderId: NoteFolderId,
    payload: UpdateFolderTitleRequest
) {
    const url = `${API_BASE}/v1/notes/folders/${encodeURIComponent(folderId)}/title`;
    return moduleFetch<NoteFolderDto>(url, {
        method: 'PATCH',
        body: payload,
    });
}

/** Transfer note to another folder (removes from others, adds to target). */
export async function transferNoteToFolder(
    teamId: TeamId,
    noteId: NoteEntryId,
    targetFolderId: NoteFolderId
) {
    const url = `${API_BASE}/v1/notes/${encodeURIComponent(noteId)}/transfer/${encodeURIComponent(targetFolderId)}`;
    return moduleFetch<NoteEntryDto>(url, {
        method: 'POST',
    });
}

export async function toggleNoteArchive(
    teamId: TeamId,
    noteId: NoteEntryId
) {
    const url = `${API_BASE}/v1/notes/${encodeURIComponent(noteId)}/toggle-archive`;

    return moduleFetch<NoteEntryDto>(url, {
        method: 'POST',
    });
}

/** Delete a note. */
export async function deleteNote(
    teamId: TeamId,
    noteId: NoteEntryId
) {
    const url = `${API_BASE}/v1/notes/${encodeURIComponent(
        noteId
    )}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/**
 * Delete folder and all notes inside.
 * (Notes that belong only to this folder are deleted; others are detached.)
 */
export async function deleteFolder(
    teamId: TeamId,
    folderId: NoteFolderId
) {
    const url = `${API_BASE}/v1/notes/folders/${encodeURIComponent(folderId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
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

export async function getFolder(
    teamId: TeamId,
    folderId: NoteFolderId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${API_BASE}/v1/notes/folders/${encodeURIComponent(folderId)}`;
    return moduleFetch<NoteFolderDto>(url, { signal: opts?.signal });
}

export async function getFolders(
    teamId: TeamId,
    opts?: { signal?: AbortSignal }
) {
    const url = `${API_BASE}/v1/notes/folders`;
    return moduleFetch<NoteFolderDto[]>(url, { signal: opts?.signal });
}
