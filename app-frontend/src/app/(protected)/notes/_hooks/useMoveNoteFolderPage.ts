'use client';

import { translate as tr } from '@/i18n/translate';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import {
    getNote,
    getFolders,
    transferNoteToFolder,
} from '../_api/notes-client';
import type {
    ApiError,
    NoteEntryDto,
    NoteEntryId,
    NoteFolderDto,
    NoteFolderId,
    TeamId,
} from '../_types/notes-types';
import { notesKeys } from '../_utils/notesKeys';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';

export function useMoveNoteFolderPage(noteId: NoteEntryId) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [error, setError] = React.useState<ApiError | null>(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    // Queries
    const {
        data: note,
        isLoading: noteLoading,
        error: noteError,
    } = useQuery<NoteEntryDto, unknown>({
        queryKey: ['notes', 'detail', teamId, noteId],
        queryFn: () => getNote(teamId as TeamId, noteId),
        enabled: !!teamId,
    });

    const {
        data: folders,
        isLoading: foldersLoading,
        error: foldersError,
    } = useQuery<NoteFolderDto[], unknown>({
        queryKey: notesKeys.folders(teamId ?? ''),
        queryFn: () => getFolders(teamId as TeamId),
        enabled: !!teamId,
    });

    React.useEffect(() => {
        const err = (noteError as any) ?? (foldersError as any) ?? null;
        if (err) {
            setError(apiErrorFromUnknown(err));
        } else {
            setError(null);
        }
    }, [noteError, foldersError]);

    // Remind: primary folder from DTO
    const currentFolderId: NoteFolderId | null =
        (note?.primaryFolderUuid as NoteFolderId) ?? null;

    // Mutation
    const {
        mutateAsync: moveMutation,
        isPending: moving,
    } = useMutation({
        mutationFn: async (targetFolderId: NoteFolderId) => {
            if (!teamId) throw new Error(tr("No active team"));
            return transferNoteToFolder(teamId, noteId, targetFolderId);
        },
        onSuccess: async (updated, targetFolderId) => {
            if (!teamId) return;
            const updatedNote = updated as NoteEntryDto;

            // detail cache
            queryClient.setQueryData<NoteEntryDto | undefined>(
                ['notes', 'detail', teamId, noteId],
                updatedNote
            );

            // notes lists
            queryClient.setQueryData<NoteEntryDto[] | undefined>(
                ['notes', 'list', teamId, false],
                (prev) =>
                    prev?.map((n) =>
                        n.uuid === updatedNote.uuid ? updatedNote : n
                    ) ?? prev
            );
            queryClient.setQueryData<NoteEntryDto[] | undefined>(
                ['notes', 'list', teamId, true],
                (prev) =>
                    prev?.map((n) =>
                        n.uuid === updatedNote.uuid ? updatedNote : n
                    ) ?? prev
            );

            // old folder cache
            if (currentFolderId) {
                queryClient.setQueryData<NoteEntryDto[] | undefined>(
                    ['notes', 'folder-notes', teamId, currentFolderId],
                    (prev) =>
                        prev?.filter((n) => n.uuid !== updatedNote.uuid) ?? prev
                );
            }

            // new folder cache
            const newFolderId =
                (updatedNote.primaryFolderUuid as NoteFolderId) ?? targetFolderId;

            queryClient.setQueryData<NoteEntryDto[] | undefined>(
                ['notes', 'folder-notes', teamId, newFolderId],
                (prev) => {
                    const without =
                        prev?.filter((n) => n.uuid !== updatedNote.uuid) ?? [];
                    return [updatedNote, ...without];
                }
            );

            await invalidateNotesCache(queryClient);

            // back to /notes
            router.push('/notes');
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const handleMoveToFolder = React.useCallback(
        async (folderId: NoteFolderId) => {
            await moveMutation(folderId);
        },
        [moveMutation]
    );

    const handleCancel = React.useCallback(() => {
        router.push('/notes');
    }, [router]);

    const loading =
        !isLoaded ||
        !isAuthenticated ||
        (!!teamId && (noteLoading || foldersLoading));

    return {
        // auth
        isLoaded,
        isAuthenticated,
        activeTeamId,
        teamId,

        // data
        note,
        folders: folders ?? [],
        currentFolderId,

        // status
        loading,
        moving,
        error,

        // handlers
        handleMoveToFolder,
        handleCancel,
    };
}
