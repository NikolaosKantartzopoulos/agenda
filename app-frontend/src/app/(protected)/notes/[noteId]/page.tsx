'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Container } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { getNotes, deleteNote, toggleNoteArchive } from '../_api/notes-client';
import type { NoteEntryDto, TeamId } from '../_types/notes-types';
import { NoteCard } from '../_components/NoteCard';
import { invalidateNotesCache } from '../_utils/invalidateNotesCache';
import { removeNoteFromCaches, upsertNoteInCaches } from '../_utils/notesCacheUpdates';

export default function NoteViewPage() {
    const params = useParams<{ noteId: string }>();
    const noteId = params.noteId;
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();
    const teamId = activeTeamId as TeamId;
    const [deleteOpen, setDeleteOpen] = React.useState(false);

    const { data: notes, isLoading } = useQuery<NoteEntryDto[], unknown>({
        queryKey: ['notes', 'list', teamId, false],
        queryFn: () => getNotes(teamId, { userOnly: false }),
        enabled: !!teamId,
    });

    const note = React.useMemo(() => notes?.find(n => n.uuid === noteId) || null, [notes, noteId]);

    const toggleArchiveMutation = useMutation({
        mutationFn: async () => toggleNoteArchive(teamId, noteId),
        onSuccess: (updatedNote) => {
            upsertNoteInCaches(queryClient, teamId, updatedNote as NoteEntryDto);
            void invalidateNotesCache(queryClient);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async () => deleteNote(teamId, noteId),
        onSuccess: () => {
            removeNoteFromCaches(queryClient, teamId, noteId, note?.primaryFolderUuid);
            void invalidateNotesCache(queryClient);
            if (note?.primaryFolderUuid) router.push(`/notes/folders/${note.primaryFolderUuid}`);
            else router.push('/notes');
        }
    });

    const handleDelete = () => setDeleteOpen(true);

    if (!isLoaded || isLoading) return <LoadingSpinner centered sx={{ mt: 8 }} />;
    if (!isAuthenticated || !teamId) return <Container maxWidth="sm" sx={{ mt: 8 }}><Alert severity="error" sx={{ borderRadius: 2 }}>{tr("Please sign in and select a team.")}</Alert></Container>;
    if (!note) return <Container maxWidth="sm" sx={{ mt: 8 }}><Alert severity="warning" sx={{ borderRadius: 2 }}>{tr("Note not found. It may have been deleted.")}</Alert></Container>;

    return (
        <Box
            sx={{
                width: '100%',
                boxSizing: 'border-box',
                bgcolor: 'background.default',
            }}
        >
            <NoteCard
                note={note}
                layout="view"
                onEdit={() => router.push(`/notes/${encodeURIComponent(noteId)}/edit`)}
                onDelete={handleDelete}
                onToggleArchive={() => toggleArchiveMutation.mutate()}
                onChangeFolder={() => router.push(`/notes/${encodeURIComponent(noteId)}/move-folder`)}
                onGoToFolder={
                    note.primaryFolderUuid
                        ? () => {
                            const folderId = note.primaryFolderUuid as string;
                            router.push(`/notes/folders/${encodeURIComponent(folderId)}`);
                        }
                        : undefined
                }
            />
            <ConfirmDialog
                open={deleteOpen}
                title={tr("Delete note?")}
                body={tr("This cannot be undone.")}
                loading={deleteMutation.isPending}
                onCancel={() => {
                    if (!deleteMutation.isPending) setDeleteOpen(false);
                }}
                onConfirm={() => deleteMutation.mutate()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
