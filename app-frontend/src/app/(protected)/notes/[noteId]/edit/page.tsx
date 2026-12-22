'use client';

import { translate as tr } from '@/i18n/translate';
import ArchiveIcon from '@mui/icons-material/Archive';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import UnarchiveIcon from '@mui/icons-material/Unarchive';
import {
    Button,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
    Container,
} from '@mui/material';
import { useParams } from 'next/navigation';

import type { NoteEntryId } from '../../_types/notes-types';
import { useEditNotePage } from '../../_hooks/useEditNotePage';
import { NoteEditorForm } from '../../_components/NoteEditorForm';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function EditNotePage() {
    const params = useParams<{ noteId: string }>();
    const noteId = params.noteId as NoteEntryId;

    const {
        isLoaded, isAuthenticated, activeTeamId, note, noteLoading,
        title, setTitle, body, setBody, formRef, canSubmit, submitting,
        error, archiving, handleTitleKeyDown, handleSubmit, handleCancel,
        handleToggleArchive, handleChangeFolder,
    } = useEditNotePage(noteId);

    if (!isLoaded || noteLoading) return <LoadingSpinner centered sx={{ mt: 8 }} />;

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{ fontWeight: 600 }}>

                        {tr("Access Restricted")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">

                        {tr("You need to be signed in to edit notes.")}
                    </Typography>
                </Paper>
            </Container>
        );
    }

    if (!note) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{ fontWeight: 600 }}>

                        {tr("Note Not Found")}
                    </Typography>
                    {error && (
                        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                            {error.message}
                        </Typography>
                    )}
                    <Button
                        variant="contained"
                        disableElevation
                        onClick={handleCancel}
                        sx={{ textTransform: 'none', borderRadius: 2 }}
                    >

                        {tr("Back to Notes")}
                    </Button>
                </Paper>
            </Container>
        );
    }

    return (
        <NoteEditorForm
            heading={tr("Edit Note")}
            headerExtra={
                note.primaryFolderUuid ? (
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mt: 0.25 }}>
                        <Typography variant="caption" color="text.secondary">

                            {tr("in")}
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {note.primaryFolderTitle ?? tr("Folder")}
                        </Typography>
                        <Tooltip title={tr("Change folder")}>
                            <IconButton
                                size="small"
                                aria-label={tr("Change folder")}
                                onClick={handleChangeFolder}
                                sx={{ p: 0.25 }}
                            >
                                <DriveFileMoveIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                ) : undefined
            }
            title={title}
            onTitleChange={setTitle}
            body={body}
            onBodyChange={setBody}
            formRef={formRef}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            onTitleKeyDown={handleTitleKeyDown}
            canSubmit={canSubmit && !archiving}
            submitting={submitting}
            submitLabel={tr("Save")}
            submittingLabel={tr("Saving…")}
            cancelDisabled={submitting || archiving}
            error={error}
            footer={
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                >
                    <Button
                        variant="outlined"
                        size="small"
                        color={note.archived ? 'warning' : 'inherit'}
                        startIcon={note.archived ? <UnarchiveIcon /> : <ArchiveIcon />}
                        onClick={handleToggleArchive}
                        disabled={archiving || submitting}
                        sx={{ textTransform: 'none', borderRadius: 2 }}
                    >
                        {archiving ? tr("Updating…") : note.archived ? tr("Unarchive") : tr("Archive")}
                    </Button>
                    <Typography
                        variant="caption"
                        sx={{ color: note.archived ? 'warning.main' : 'text.secondary' }}
                    >
                        {note.archived
                            ? tr("This note is archived.")
                            : tr("This note is active (not archived).")}
                    </Typography>
                </Stack>
            }
        />
    );
}
