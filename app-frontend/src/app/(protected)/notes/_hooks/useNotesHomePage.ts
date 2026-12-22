'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { normalizeGreek } from '@/lib/ui/utilities';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import {
    getFolders,
    getNotes,
    deleteNote,
    toggleNoteArchive,
} from '../_api/notes-client';
import type {
    ApiError,
    NoteEntryDto,
    NoteFolderDto,
    TeamId,
    NoteEntryId,
} from '../_types/notes-types';
import { notesKeys } from '../_utils/notesKeys';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';
import { removeNoteFromCaches, upsertNoteInCaches } from '../_utils/notesCacheUpdates';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;

/** True if `updatedAt` is within the last 3 hours (client clock). */
function isUpdatedWithinLast3Hours(note: NoteEntryDto): boolean {
    const t = new Date(note.updatedAt).getTime();
    if (Number.isNaN(t)) return false;
    return Date.now() - t <= THREE_HOURS_MS;
}

export function useNotesHomePage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [userOnly, setUserOnly] = React.useState(false); // false = all, true = personal only
    const [showArchived, setShowArchived] = useStoredBooleanPreference(
        PREF_KEYS.notesHomeShowArchived,
        false,
    );
    const [searchTerm, setSearchTerm] = React.useState('');
    const [error, setError] = React.useState<ApiError | null>(null);
    const [folderPickerOpen, setFolderPickerOpen] = React.useState(false);

    // Queries
    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    const {
        data: foldersData,
        isLoading: foldersLoading,
        error: foldersError,
    } = useQuery<NoteFolderDto[], unknown>({
        queryKey: notesKeys.folders(teamId ?? ''),
        queryFn: () => getFolders(teamId as TeamId),
        enabled: !!teamId,
        refetchOnWindowFocus: false,
    });

    const {
        data: notesData,
        isLoading: notesLoading,
        error: notesError,
    } = useQuery<NoteEntryDto[], unknown>({
        queryKey: ['notes', 'list', teamId, userOnly],
        queryFn: () =>
            getNotes(teamId as TeamId, {
                userOnly,
            }),
        enabled: !!teamId,
        refetchOnWindowFocus: false,
        // keepPreviousData is already true globally, so switching userOnly is smooth
    });

// after the two useQuery calls

    const folders = React.useMemo(() => {
        if (!foldersData) return [];
        // copy so we don't mutate React Query's cache
        return [...foldersData].sort((a, b) =>
            (a.title ?? '').localeCompare(b.title ?? '', undefined, {
                sensitivity: 'base',
            })
        );
    }, [foldersData]);

    const notes = React.useMemo(() => {
        if (!notesData) return [];

        const toMs = (v?: string | null) => {
            if (!v) return 0;
            const t = new Date(v).getTime();
            return Number.isNaN(t) ? 0 : t;
        };

        // sort by updatedAt desc, fallback to createdAt if needed
        return [...notesData].sort((a, b) => {
            const bTime = toMs(b.updatedAt) || toMs((b as any).createdAt);
            const aTime = toMs(a.updatedAt) || toMs((a as any).createdAt);
            return bTime - aTime;
        });
    }, [notesData]);

    // fold query errors into page error state
    React.useEffect(() => {
        const err = (foldersError as any) ?? (notesError as any) ?? null;
        if (err) {
            setError(apiErrorFromUnknown(err));
        } else {
            setError(null);
        }
    }, [foldersError, notesError]);

    const loading =
        !isLoaded ||
        !isAuthenticated ||
        (!!teamId && (foldersLoading || notesLoading));

    // Mutations
    const deleteNoteMutation = useMutation({
        mutationFn: async (noteId: NoteEntryId) => {
            if (!teamId) throw new Error(tr("No teamId"));
            await deleteNote(teamId, noteId);
            return noteId;
        },
        onSuccess: (deletedId: NoteEntryId) => {
            if (!teamId) return;

            removeNoteFromCaches(queryClient, teamId, deletedId);
            void invalidateNotesCache(queryClient);
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const toggleArchiveMutation = useMutation({
        mutationFn: async (noteId: NoteEntryId) => {
            if (!teamId) throw new Error(tr("No teamId"));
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

    // Navigation actions
    const handleCreateNote = React.useCallback(() => {
        setFolderPickerOpen(true);
    }, []);

    const closeFolderPicker = React.useCallback(() => {
        setFolderPickerOpen(false);
    }, []);

    const onPickFolderForNote = React.useCallback(
        (folderId: string) => {
            setFolderPickerOpen(false);
            router.push(`/notes/create?folderId=${encodeURIComponent(folderId)}`);
        },
        [router]
    );

    const handleCreateFolder = React.useCallback(() => {
        router.push('/notes/folders/create');
    }, [router]);

    const handleOpenFolder = React.useCallback(
        (folderId: string) => {
            router.push(`/notes/folders/${encodeURIComponent(folderId)}`);
        },
        [router]
    );

    const handleEditNote = React.useCallback(
        (noteId: NoteEntryId) => {
            router.push(`/notes/${encodeURIComponent(noteId)}/edit`);
        },
        [router]
    );

    const [pendingDeleteNoteId, setPendingDeleteNoteId] =
        React.useState<NoteEntryId | null>(null);

    const handleDeleteNote = React.useCallback((noteId: NoteEntryId) => {
        setPendingDeleteNoteId(noteId);
    }, []);

    const cancelDeleteNote = React.useCallback(() => {
        if (!deleteNoteMutation.isPending) setPendingDeleteNoteId(null);
    }, [deleteNoteMutation.isPending]);

    const confirmDeleteNote = React.useCallback(async () => {
        if (!teamId || !pendingDeleteNoteId) return;
        try {
            await deleteNoteMutation.mutateAsync(pendingDeleteNoteId);
            setPendingDeleteNoteId(null);
        } catch {
            // error surfaced via mutation / page error state
        }
    }, [teamId, pendingDeleteNoteId, deleteNoteMutation]);

    const handleToggleNoteArchive = React.useCallback(
        async (noteId: NoteEntryId) => {
            if (!teamId) return;
            await toggleArchiveMutation.mutateAsync(noteId);
        },
        [teamId, toggleArchiveMutation]
    );

    // Search / filtering — when searching, include archived notes without mutating the stored pref
    const visibleNotes = React.useMemo(() => {
        const q = normalizeGreek(searchTerm.trim());
        const includeArchived = showArchived || q.length > 0;

        return notes.filter((note) => {
            if (!includeArchived && note.archived) return false;

            // Recently edited active notes always show (ignore search)
            if (isUpdatedWithinLast3Hours(note)) return true;

            if (!q) return true;

            const title = note.title ?? '';
            const body = note.body ?? '';
            const folderTitle =
                note.primaryFolderTitle ?? (note as any).folderTitle ?? '';

            const haystack = normalizeGreek(`${title} ${body} ${folderTitle}`);

            return haystack.includes(q);
        });
    }, [notes, searchTerm, showArchived]);

    return {
        // auth / team
        isLoaded,
        isAuthenticated,
        activeTeamId: teamId,

        // data
        folders,
        notes,
        visibleNotes,

        // filters
        userOnly,
        setUserOnly,
        searchTerm,
        setSearchTerm,
        showArchived,
        setShowArchived,

        // status
        loading,
        error,

        // actions
        handleCreateNote,
        folderPickerOpen,
        closeFolderPicker,
        onPickFolderForNote,
        handleCreateFolder,
        handleOpenFolder,
        handleEditNote,
        handleDeleteNote,
        pendingDeleteNoteId,
        cancelDeleteNote,
        confirmDeleteNote,
        deleteNoteLoading: deleteNoteMutation.isPending,
        handleToggleNoteArchive,
    };
}
