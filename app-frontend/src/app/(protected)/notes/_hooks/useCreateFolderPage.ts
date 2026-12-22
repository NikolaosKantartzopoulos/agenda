'use client';

import { translate as tr } from '@/i18n/translate';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { createEmptyFolder } from '../_api/notes-client';
import type {
    ApiError,
    NoteFolderDto,
    NoteFolderId,
    TeamId,
} from '../_types/notes-types';
import { notesKeys } from '../_utils/notesKeys';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';

export function useCreateFolderPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [title, setTitle] = React.useState('');
    const [error, setError] = React.useState<ApiError | null>(null);
    const formRef = React.useRef<HTMLFormElement>(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    const {
        mutateAsync: createFolderMutation,
        isPending: submitting,
    } = useMutation({
        mutationFn: async () => {
            if (!teamId) {
                throw new Error(tr("No active team"));
            }
            return createEmptyFolder(teamId, { title: title.trim() });
        },
        onSuccess: async (folder) => {
            if (!teamId || !folder) return;

            const newFolder = folder as NoteFolderDto;
            const folderId = newFolder.uuid as NoteFolderId;

            // folders list
            queryClient.setQueryData<NoteFolderDto[] | undefined>(
                notesKeys.folders(teamId),
                (prev) => (prev ? [newFolder, ...prev] : [newFolder])
            );

            // prime folder caches
            queryClient.setQueryData<NoteFolderDto | undefined>(
                ['notes', 'folder', teamId, folderId],
                newFolder
            );
            queryClient.setQueryData<unknown>(
                ['notes', 'folder-notes', teamId, folderId],
                [] // new folder starts empty
            );

            await invalidateNotesCache(queryClient);

            // open new folder
            router.push(`/notes/folders/${folderId}`);
        },
        onError: (e: any) => {
            setError(apiErrorFromUnknown(e));
        },
    });

    const canSubmit = !!title.trim() && !!teamId && !submitting;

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
        await createFolderMutation();
    };

    const handleCancel = () => {
        router.push('/notes');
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
        error,
        setError,

        // status
        submitting,
        canSubmit,

        // refs & handlers
        formRef,
        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    };
}
