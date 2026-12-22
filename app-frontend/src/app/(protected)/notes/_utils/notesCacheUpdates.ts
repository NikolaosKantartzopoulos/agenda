import type { QueryClient } from '@tanstack/react-query';

import type { NoteEntryDto, NoteEntryId, NoteFolderDto, NoteFolderId, TeamId } from '../_types/notes-types';
import { notesKeys } from './notesKeys';

export function prependNoteToListCaches(
    queryClient: QueryClient,
    teamId: TeamId,
    note: NoteEntryDto
): void {
    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, false],
        (prev) => (prev ? [note, ...prev] : [note])
    );
    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, true],
        (prev) => (prev ? [note, ...prev] : [note])
    );
}

/** Update a note in both list caches and every known folder-notes cache. */
export function upsertNoteInCaches(
    queryClient: QueryClient,
    teamId: TeamId,
    note: NoteEntryDto
): void {
    const patch = (prev: NoteEntryDto[] | undefined) =>
        prev?.map((n) => (n.uuid === note.uuid ? note : n)) ?? prev;

    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, false],
        patch
    );
    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, true],
        patch
    );

    const folders =
        queryClient.getQueryData<NoteFolderDto[] | undefined>(notesKeys.folders(teamId)) ?? [];

    for (const folder of folders) {
        queryClient.setQueryData<NoteEntryDto[] | undefined>(
            ['notes', 'folder-notes', teamId, folder.uuid],
            patch
        );
    }

    // Also patch primary folder if folders list was empty / not loaded yet
    if (note.primaryFolderUuid) {
        queryClient.setQueryData<NoteEntryDto[] | undefined>(
            ['notes', 'folder-notes', teamId, note.primaryFolderUuid],
            patch
        );
    }
}

/** Remove a note from both list caches and every known folder-notes cache. */
export function removeNoteFromCaches(
    queryClient: QueryClient,
    teamId: TeamId,
    noteId: NoteEntryId,
    primaryFolderId?: string | null
): void {
    const drop = (prev: NoteEntryDto[] | undefined) =>
        prev?.filter((n) => n.uuid !== noteId) ?? prev;

    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, false],
        drop
    );
    queryClient.setQueryData<NoteEntryDto[] | undefined>(
        ['notes', 'list', teamId, true],
        drop
    );

    const folders =
        queryClient.getQueryData<NoteFolderDto[] | undefined>(notesKeys.folders(teamId)) ?? [];

    for (const folder of folders) {
        queryClient.setQueryData<NoteEntryDto[] | undefined>(
            ['notes', 'folder-notes', teamId, folder.uuid],
            drop
        );
    }

    if (primaryFolderId) {
        queryClient.setQueryData<NoteEntryDto[] | undefined>(
            ['notes', 'folder-notes', teamId, primaryFolderId],
            drop
        );
    }

    queryClient.removeQueries({
        queryKey: ['notes', 'detail', teamId, noteId],
        exact: true,
    });
}

export function primeFolderCaches(
    queryClient: QueryClient,
    teamId: TeamId,
    folder: NoteFolderDto,
    note?: NoteEntryDto
): void {
    queryClient.setQueryData<NoteFolderDto[] | undefined>(
        notesKeys.folders(teamId),
        (prev) => {
            if (prev?.some((f) => f.uuid === folder.uuid)) return prev;
            return prev ? [folder, ...prev] : [folder];
        }
    );
    queryClient.setQueryData<NoteFolderDto | undefined>(
        ['notes', 'folder', teamId, folder.uuid],
        folder
    );
    if (note) {
        queryClient.setQueryData<NoteEntryDto[] | undefined>(
            ['notes', 'folder-notes', teamId, folder.uuid],
            (prev) => (prev ? [note, ...prev] : [note])
        );
    }
}

/** refetchOnMount is false globally — inactive folder queries need an explicit refetch. */
export async function refetchNotesFolders(
    queryClient: QueryClient,
    teamId: TeamId
): Promise<NoteFolderDto[]> {
    await queryClient.refetchQueries({ queryKey: notesKeys.folders(teamId) });
    return queryClient.getQueryData<NoteFolderDto[]>(notesKeys.folders(teamId)) ?? [];
}

export function folderFromNote(
    note: NoteEntryDto,
    teamId: TeamId,
    fallbackTitle: string
): NoteFolderDto | null {
    if (!note.primaryFolderUuid) return null;
    const timestamp = note.updatedAt;
    return {
        uuid: note.primaryFolderUuid as NoteFolderId,
        title: note.primaryFolderTitle ?? fallbackTitle,
        teamId,
        createdAt: timestamp,
        updatedAt: timestamp,
    };
}
