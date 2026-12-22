'use client';

import { translate as tr } from '@/i18n/translate';
import { Paper, Typography, Container } from '@mui/material';
import { useSearchParams } from 'next/navigation';

import { useCreateNotePage } from '../_hooks/useCreateNotePage';
import { NoteEditorForm } from '../_components/NoteEditorForm';
import type { NoteFolderId } from '../_types/notes-types';
import { isUUID } from '../_types/notes-types';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function CreateNotePage() {
    const searchParams = useSearchParams();
    const folderIdParam = searchParams.get('folderId');
    const folderId: NoteFolderId | null = folderIdParam && isUUID(folderIdParam) ? (folderIdParam as NoteFolderId) : null;

    const {
        isLoaded, isAuthenticated, activeTeamId, title, setTitle, body, setBody,
        creatingInSpecificFolder, isLoadingMutation, canSubmit, error,
        formRef, handleTitleKeyDown, handleSubmit, handleCancel,
    } = useCreateNotePage(folderId);

    if (!isLoaded) return <LoadingSpinner centered sx={{ mt: 8 }} />;

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{ fontWeight: 600 }}>

                        {tr("Access Restricted")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">

                        {tr("You need to be signed in with an active team.")}
                    </Typography>
                </Paper>
            </Container>
        );
    }

    return (
        <NoteEditorForm
            heading={creatingInSpecificFolder ? tr("Create Note in Folder") : tr("Create Note")}
            subtitle={
                !creatingInSpecificFolder
                    ? tr("No folder selected. The note will go into an existing folder with the same title, or a new folder will be created if none matches.")
                    : undefined
            }
            title={title}
            onTitleChange={setTitle}
            body={body}
            onBodyChange={setBody}
            formRef={formRef}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            onTitleKeyDown={handleTitleKeyDown}
            canSubmit={canSubmit}
            submitting={isLoadingMutation}
            submitLabel={tr("Create")}
            submittingLabel={tr("Creating…")}
            error={error}
        />
    );
}
