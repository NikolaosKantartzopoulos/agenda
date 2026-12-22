'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { normalizeGreek } from '@/lib/ui/utilities';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import {
    getFolder,
    getNotesOfFolder,
    deleteNote,
    deleteFolder,
    toggleNoteArchive,
    updateFolderTitle
} from '../_api/notes-client';
import type {
    ApiError,
    NoteEntryDto,
    NoteFolderDto,
    NoteFolderId,
    NoteEntryId,
    TeamId,
} from '../_types/notes-types';
import { notesKeys } from '../_utils/notesKeys';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';
import { removeNoteFromCaches, upsertNoteInCaches } from '../_utils/notesCacheUpdates';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

export function useNotesFolderPage(folderId: NoteFolderId) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [error, setError] = React.useState<ApiError | null>(null);
    const [deletingNoteIds, setDeletingNoteIds] = React.useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = React.useState('');
    const [showArchived, setShowArchived] = useStoredBooleanPreference(
        PREF_KEYS.notesFolderShowArchived,
        true,
    );

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    // Queries
    const {
        data: folderData,
        isLoading: folderLoading,
        error: folderError,
    } = useQuery<NoteFolderDto, unknown>({
        queryKey: ['notes', 'folder', teamId, folderId],
        queryFn: () => getFolder(teamId as TeamId, folderId),
        enabled: !!teamId,
        refetchOnWindowFocus: false,
    });

    const {
        data: notesData,
        isLoading: notesLoading,
        error: notesError,
    } = useQuery<NoteEntryDto[], unknown>({
        queryKey: ['notes', 'folder-notes', teamId, folderId],
        queryFn: () => getNotesOfFolder(teamId as TeamId, folderId),
        enabled: !!teamId,
        refetchOnWindowFocus: false,
    });

    const folder = folderData ?? null;
    const notes = notesData ?? [];

    // combine query errors into one ApiError
    React.useEffect(() => {
        const err = (folderError as any) ?? (notesError as any) ?? null;
        if (err) {
            setError(apiErrorFromUnknown(err));
        } else {
            setError(null);
        }
    }, [folderError, notesError]);

    const loading =
        !isLoaded ||
        !isAuthenticated ||
        (!!teamId && (folderLoading || notesLoading));

    // Mutations
    const deleteFolderMutation = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No teamId"));
            }
            await deleteFolder(teamId, folderId);
        },
        onSuccess: async () => {
            if (!teamId) return;

            // folders list
            queryClient.setQueryData<NoteFolderDto[] | undefined>(
                notesKeys.folders(teamId),
                (prev) => prev?.filter((f) => f.uuid !== folderId) ?? prev
            );

            // cancel folder queries
            await queryClient.cancelQueries({
                queryKey: ['notes', 'folder', teamId, folderId],
            });
            await queryClient.cancelQueries({
                queryKey: ['notes', 'folder-notes', teamId, folderId],
            });

            // drop folder caches
            queryClient.removeQueries({
                queryKey: ['notes', 'folder', teamId, folderId],
            });
            queryClient.removeQueries({
                queryKey: ['notes', 'folder-notes', teamId, folderId],
            });

            await invalidateNotesCache(queryClient);

            // back to /notes
            router.push('/notes');
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const deleteNoteMutation = useMutation({
        mutationFn: async (noteId: NoteEntryId) => {
            if (!teamId) {
                throw new Error(tr("No teamId"));
            }
            await deleteNote(teamId, noteId);
            return noteId;
        },
        onSuccess: (deletedId: NoteEntryId) => {
            if (!teamId) return;

            removeNoteFromCaches(queryClient, teamId, deletedId, folderId);
            void invalidateNotesCache(queryClient);
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const toggleArchiveMutation = useMutation({
        mutationFn: async (noteId: NoteEntryId) => {
            if (!teamId) {
                throw new Error(tr("No teamId"));
            }
            // backend returns updated NoteEntryDto
            return toggleNoteArchive(teamId, noteId);
        },
        onSuccess: (updated) => {
            if (!teamId) return;
            upsertNoteInCaches(queryClient, teamId, updated as NoteEntryDto);
            void invalidateNotesCache(queryClient);
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const renameFolderTitleMutation = useMutation({
        mutationFn: async (newTitle: string) => {
            if (!teamId) {
                throw new Error(tr("No teamId"));
            }
            const trimmed = newTitle.trim();
            if (!trimmed) {
                throw new Error(tr("Folder title cannot be empty"));
            }

            return updateFolderTitle(teamId, folderId, { title: trimmed });
        },
        onSuccess: (updated) => {
            if (!teamId) return;
            const updatedFolder = updated as NoteFolderDto;

            // folder cache
            queryClient.setQueryData<NoteFolderDto | undefined>(
                ['notes', 'folder', teamId, folderId],
                updatedFolder
            );

            // folders list
            queryClient.setQueryData<NoteFolderDto[] | undefined>(
                notesKeys.folders(teamId),
                (prev) =>
                    prev?.map((f) =>
                        f.uuid === updatedFolder.uuid ? updatedFolder : f
                    ) ?? prev
            );

            // Notes lists embed primaryFolderTitle — refetch so titles stay in sync
            void invalidateNotesCache(queryClient);
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const handleRenameFolderTitle = React.useCallback(
        async (newTitle: string) => {
            await renameFolderTitleMutation.mutateAsync(newTitle);
        },
        [renameFolderTitleMutation]
    );

    // Navigation / actions
    const handleCreateNote = React.useCallback(() => {
        router.push(`/notes/create?folderId=${encodeURIComponent(folderId)}`);
    }, [router, folderId]);

    const handleBack = React.useCallback(() => {
        router.push('/notes');
    }, [router]);

    const [pendingDeleteFolder, setPendingDeleteFolder] = React.useState(false);
    const [pendingDeleteNoteId, setPendingDeleteNoteId] =
        React.useState<NoteEntryId | null>(null);

    const handleDeleteFolder = React.useCallback(() => {
        if (!teamId || !folder) return;
        setPendingDeleteFolder(true);
    }, [teamId, folder]);

    const cancelDeleteFolder = React.useCallback(() => {
        if (!deleteFolderMutation.isPending) setPendingDeleteFolder(false);
    }, [deleteFolderMutation.isPending]);

    const confirmDeleteFolder = React.useCallback(async () => {
        if (!teamId || !folder) return;
        try {
            await deleteFolderMutation.mutateAsync();
            setPendingDeleteFolder(false);
        } catch {
            // error surfaced via mutation / page error state
        }
    }, [teamId, folder, deleteFolderMutation]);

    const handleDeleteNote = React.useCallback((noteId: NoteEntryId) => {
        setPendingDeleteNoteId(noteId);
    }, []);

    const cancelDeleteNote = React.useCallback(() => {
        if (!deleteNoteMutation.isPending) setPendingDeleteNoteId(null);
    }, [deleteNoteMutation.isPending]);

    const confirmDeleteNote = React.useCallback(async () => {
        if (!teamId || !pendingDeleteNoteId) return;

        setDeletingNoteIds((prev) => new Set(prev).add(pendingDeleteNoteId));
        setError(null);

        try {
            await deleteNoteMutation.mutateAsync(pendingDeleteNoteId);
            setPendingDeleteNoteId(null);
        } finally {
            setDeletingNoteIds((prev) => {
                const next = new Set(prev);
                next.delete(pendingDeleteNoteId);
                return next;
            });
        }
    }, [teamId, pendingDeleteNoteId, deleteNoteMutation]);

    const handleEditNote = React.useCallback(
        (noteId: NoteEntryId) => {
            router.push(`/notes/${encodeURIComponent(noteId)}/edit`);
        },
        [router]
    );

    const handleToggleNoteArchive = React.useCallback(
        async (noteId: NoteEntryId) => {
            if (!teamId) return;
            await toggleArchiveMutation.mutateAsync(noteId);
        },
        [teamId, toggleArchiveMutation]
    );

    // Search / filtering
    const visibleNotes = React.useMemo(() => {
        // archive filter
        const base = notes.filter((note) => showArchived || !note.archived);

        const q = normalizeGreek(searchTerm.trim());
        if (!q) return base;

        const folderTitle = folder?.title ?? '';

        return base.filter((note) => {
            const title = note.title ?? '';
            const body = note.body ?? '';

            const haystack = normalizeGreek(`${title} ${body} ${folderTitle}`);

            return haystack.includes(q);
        });
    }, [notes, folder, searchTerm, showArchived]);

    return {
        // auth / team
        isLoaded,
        isAuthenticated,
        activeTeamId,

        // data
        folder,
        notes,
        visibleNotes,

        // ui state
        loading,
        error,
        deletingFolder: deleteFolderMutation.isPending,
        deletingNoteIds,
        searchTerm,
        setSearchTerm,
        showArchived,
        setShowArchived,

        // actions
        handleCreateNote,
        handleBack,
        handleDeleteFolder,
        pendingDeleteFolder,
        cancelDeleteFolder,
        confirmDeleteFolder,
        handleDeleteNote,
        pendingDeleteNoteId,
        cancelDeleteNote,
        confirmDeleteNote,
        deleteNoteLoading: deleteNoteMutation.isPending,
        handleEditNote,
        handleToggleNoteArchive,
        handleRenameFolderTitle
    };
}
