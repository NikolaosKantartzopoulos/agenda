'use client';

import { translate as tr } from '@/i18n/translate';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import {
    createNoteWithOwnFolder,
    createNoteInFolder,
} from '../_api/notes-client';
import type {
    ApiError,
    NoteFolderId,
    NoteEntryDto,
    TeamId,
} from '../_types/notes-types';
import {
    folderFromNote,
    prependNoteToListCaches,
    primeFolderCaches,
    refetchNotesFolders,
} from '../_utils/notesCacheUpdates';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';

export function useCreateNotePage(folderId: NoteFolderId | null) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [title, setTitle] = React.useState('');
    const [body, setBody] = React.useState('');
    const [teamWideVisibility, setTeamWideVisibility] = React.useState(true);
    const [error, setError] = React.useState<ApiError | null>(null);

    const formRef = React.useRef<HTMLFormElement>(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    const creatingInSpecificFolder = !!folderId;

    const {
        mutateAsync: createNoteMutation,
        isPending: isLoadingMutation,
    } = useMutation({
        mutationFn: async () => {
            if (!teamId) throw new Error(tr("No active team"));

            const payload = {
                title: title.trim(),
                body: body.trim() || null,
                teamWideVisibility,
            };

            if (creatingInSpecificFolder && folderId) {
                return createNoteInFolder(teamId, folderId as NoteFolderId, payload);
            }
            return createNoteWithOwnFolder(teamId, payload);
        },
        onSuccess: async (created) => {
            if (!teamId || !created) return;

            const newNote = created as NoteEntryDto;
            prependNoteToListCaches(queryClient, teamId, newNote);

            let primaryFolderId = newNote.primaryFolderUuid ?? folderId;

            if (!creatingInSpecificFolder) {
                const optimisticFolder = folderFromNote(newNote, teamId, title.trim());
                if (optimisticFolder) {
                    primeFolderCaches(queryClient, teamId, optimisticFolder, newNote);
                }

                // Folder strip reads this query; refetchOnMount is false so invalidate is not enough.
                const folders = await refetchNotesFolders(queryClient, teamId);
                if (!primaryFolderId) {
                    const trimmedTitle = title.trim();
                    const matched = folders.find((f) => f.title === trimmedTitle);
                    primaryFolderId = matched?.uuid ?? null;
                }
            } else if (primaryFolderId) {
                queryClient.setQueryData<NoteEntryDto[] | undefined>(
                    ['notes', 'folder-notes', teamId, primaryFolderId],
                    (prev) => (prev ? [newNote, ...prev] : [newNote])
                );
            }

            await invalidateNotesCache(queryClient);

            if (!creatingInSpecificFolder) {
                router.push('/notes');
            } else if (primaryFolderId) {
                router.push(`/notes/folders/${primaryFolderId}`);
            } else {
                router.push('/notes');
            }
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const canSubmit = !!title.trim() && !!teamId && !isLoadingMutation;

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
        await createNoteMutation();
    };

    const handleCancel = () => {
        if (creatingInSpecificFolder && folderId) {
            router.push(`/notes/folders/${folderId}`);
        } else {
            router.push('/notes');
        }
    };

    return {
        // auth
        isLoaded,
        isAuthenticated,
        activeTeamId,
        teamId,

        // state
        title,
        setTitle,
        body,
        setBody,
        teamWideVisibility,
        setTeamWideVisibility,
        creatingInSpecificFolder,

        // status
        isLoadingMutation,
        canSubmit,
        error,
        setError,

        // refs / handlers
        formRef,
        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    };
}
