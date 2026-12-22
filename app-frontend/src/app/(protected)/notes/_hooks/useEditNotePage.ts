'use client';

import { translate as tr } from '@/i18n/translate';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { getNote, toggleNoteArchive, updateNote } from '../_api/notes-client';
import type {
    ApiError,
    NoteEntryDto,
    NoteEntryId,
    TeamId,
} from '../_types/notes-types';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';

export function useEditNotePage(noteId: NoteEntryId) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [title, setTitle] = React.useState('');
    const [body, setBody] = React.useState('');
    const [teamWideVisibility, setTeamWideVisibility] = React.useState(true);
    const [error, setError] = React.useState<ApiError | null>(null);

    const formRef = React.useRef<HTMLFormElement>(null);
    const hasInitializedForm = React.useRef(false);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    // Fetch note
    const {
        data: note,
        isLoading: noteLoading,
        error: noteError,
    } = useQuery<NoteEntryDto, unknown>({
        queryKey: ['notes', 'detail', teamId, noteId],
        queryFn: () => getNote(teamId as TeamId, noteId),
        enabled: !!teamId,
        // Skip refetch while the user is editing so the form is not reset
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // sync query error → ApiError state
    React.useEffect(() => {
        if (noteError) {
            setError(apiErrorFromUnknown(noteError));
        } else {
            setError(null);
        }
    }, [noteError]);

    // When note loads, initialize form state ONCE
    React.useEffect(() => {
        if (!note) return;
        if (hasInitializedForm.current) return;

        setTitle(note.title ?? '');
        setBody(note.body ?? '');
        setTeamWideVisibility(note.teamWideVisibility ?? true);
        hasInitializedForm.current = true;
    }, [note]);

    const isDirty = React.useMemo(() => {
        if (!note || !hasInitializedForm.current) return false;
        return (
            title !== (note.title ?? '') ||
            body !== (note.body ?? '') ||
            teamWideVisibility !== (note.teamWideVisibility ?? true)
        );
    }, [note, title, body, teamWideVisibility]);

    const patchNoteCaches = React.useCallback(
        (updatedNote: NoteEntryDto) => {
            if (!teamId) return;

            queryClient.setQueryData<NoteEntryDto | undefined>(
                ['notes', 'detail', teamId, noteId],
                updatedNote
            );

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

            const primaryFolderId = updatedNote.primaryFolderUuid;
            if (primaryFolderId) {
                queryClient.setQueryData<NoteEntryDto[] | undefined>(
                    ['notes', 'folder-notes', teamId, primaryFolderId],
                    (prev) =>
                        prev?.map((n) =>
                            n.uuid === updatedNote.uuid ? updatedNote : n
                        ) ?? prev
                );
            }

            void invalidateNotesCache(queryClient);
        },
        [noteId, queryClient, teamId]
    );

    const navigateAfterEdit = React.useCallback(
        (updatedNote: NoteEntryDto) => {
            const primaryFolderId = updatedNote.primaryFolderUuid;
            if (primaryFolderId) {
                router.push(`/notes/folders/${primaryFolderId}`);
            } else {
                router.push('/notes');
            }
        },
        [router]
    );

    // Update note mutation — caches only; callers decide navigation.
    const {
        mutateAsync: updateNoteMutation,
        isPending: submitting,
    } = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No active team"));
            }

            const payload = {
                title: title.trim(),
                body: body.trim() || null,
                teamWideVisibility,
            };

            return updateNote(teamId, noteId, payload);
        },
        onSuccess: (updated) => {
            patchNoteCaches(updated as NoteEntryDto);
        },
        onError: (e: unknown) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const persistNote = React.useCallback(async (): Promise<boolean> => {
        if (!teamId || !title.trim()) return false;
        setError(null);
        try {
            await updateNoteMutation();
            return true;
        } catch {
            return false;
        }
    }, [teamId, title, updateNoteMutation]);

    const { mutate: toggleArchive, isPending: archiving } = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No active team"));
            }
            return toggleNoteArchive(teamId, noteId);
        },
        onSuccess: (updated) => {
            patchNoteCaches(updated as NoteEntryDto);
        },
        onError: (e: unknown) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const canSubmit = !!title.trim() && !!teamId && !submitting;

    // Enter on title submits (no Shift)
    const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (canSubmit) {
                formRef.current?.dispatchEvent(
                    new Event('submit', { cancelable: true, bubbles: true })
                );
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!teamId || !title.trim()) return;

        setError(null);
        try {
            const updated = await updateNoteMutation();
            navigateAfterEdit(updated as NoteEntryDto);
        } catch {
            // error already set by mutation onError
        }
    };

    const handleCancel = () => {
        const primaryFolderId = note?.primaryFolderUuid;
        if (primaryFolderId) {
            router.push(`/notes/folders/${primaryFolderId}`);
        } else {
            router.push('/notes');
        }
    };

    const handleBack = React.useCallback(async () => {
        if (submitting) return;
        if (isDirty) {
            if (!title.trim() || !teamId) return;
            const ok = await persistNote();
            if (!ok) return;
        }
        router.back();
    }, [submitting, isDirty, title, teamId, persistNote, router]);

    const handleToggleArchive = () => {
        setError(null);
        toggleArchive();
    };

    const handleChangeFolder = () => {
        router.push(`/notes/${encodeURIComponent(noteId)}/move-folder`);
    };

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                void handleBack();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [handleBack]);

    const isDirtyRef = React.useRef(isDirty);
    const canPersistRef = React.useRef(false);
    const submittingRef = React.useRef(submitting);
    const persistRef = React.useRef(persistNote);
    isDirtyRef.current = isDirty;
    canPersistRef.current = !!title.trim() && !!teamId;
    submittingRef.current = submitting;
    persistRef.current = persistNote;

    // Extra history entry so browser Back is intercepted while editing.
    React.useEffect(() => {
        window.history.pushState({ notesEditGuard: true }, '');

        const onPopState = () => {
            if (submittingRef.current) {
                window.history.pushState({ notesEditGuard: true }, '');
                return;
            }
            if (isDirtyRef.current) {
                window.history.pushState({ notesEditGuard: true }, '');
                if (!canPersistRef.current) return;
                void (async () => {
                    const ok = await persistRef.current();
                    if (ok) router.back();
                })();
                return;
            }
            router.back();
        };

        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [router]);

    return {
        // auth
        isLoaded,
        isAuthenticated,
        activeTeamId,
        teamId,

        // data
        note,
        noteLoading,

        // form state
        title,
        setTitle,
        body,
        setBody,
        teamWideVisibility,
        setTeamWideVisibility,
        formRef,
        canSubmit,
        submitting,
        archiving,
        isDirty,

        // errors
        error,
        setError,

        // handlers
        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
        handleBack,
        handleToggleArchive,
        handleChangeFolder,
    };
}
