'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Paper, Stack, Typography, Container } from '@mui/material';
import { useRouter } from 'next/navigation';

import { useNotesHomePage } from './_hooks/useNotesHomePage';
import { FolderListRow } from './_components/FolderListRow';
import { NotesActionBar } from './_components/NotesActionBar';
import { NotesCollection } from './_components/NotesCollection';
import PickNoteFolderDialog from './_components/PickNoteFolderDialog';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { useNotesViewMode } from './_hooks/useNotesViewMode';

export default function NotesHomePage() {
    const router = useRouter();
    const [viewMode, setViewMode] = useNotesViewMode();

    const {
        isLoaded, isAuthenticated, activeTeamId, folders, visibleNotes,
        searchTerm, setSearchTerm, loading, error,
        handleCreateNote, folderPickerOpen, closeFolderPicker, onPickFolderForNote,
        handleCreateFolder, handleOpenFolder,
        handleEditNote, handleDeleteNote, pendingDeleteNoteId, cancelDeleteNote,
        confirmDeleteNote, deleteNoteLoading, showArchived, setShowArchived, handleToggleNoteArchive
    } = useNotesHomePage();

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 8 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{
                        fontWeight: 600
                    }}>

                        {tr("Access Restricted")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Please sign in and select an active team to view your notes.")}
                    </Typography>
                </Paper>
            </Container>
        );
    }

    return (
        <Box sx={{ width: '100%', p: 0.25 }}>
            <Stack spacing={0}>
                {error && (
                    <Alert severity={error.severity ?? 'error'} sx={{ borderRadius: 2 }}>
                        {error.message || tr("Something went wrong while loading notes.")}
                    </Alert>
                )}

                <Box sx={{mb: 0}}>
                    <FolderListRow
                        folders={folders}
                        onOpenFolder={handleOpenFolder}
                    />
                    <NotesActionBar
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onCreateFolder={handleCreateFolder}
                        onCreateNote={handleCreateNote}
                        showArchived={showArchived}
                        onToggleShowArchived={() => setShowArchived((prev) => !prev)}
                        viewMode={viewMode}
                        onToggleView={() => setViewMode((prev) => prev === 'grid' ? 'list' : 'grid')}
                    />
                </Box>

                <NotesCollection
                    notes={visibleNotes}
                    viewMode={viewMode}
                    onEditNote={handleEditNote}
                    onViewNote={(id) => router.push(`/notes/${encodeURIComponent(id)}`)}
                    onToggleArchive={handleToggleNoteArchive}
                    onDeleteNote={handleDeleteNote}
                    onChangeFolder={(id) => router.push(`/notes/${encodeURIComponent(id)}/move-folder`)}
                    onGoToFolder={(folderId) => router.push(`/notes/folders/${encodeURIComponent(folderId)}`)}
                />

                <PickNoteFolderDialog
                    open={folderPickerOpen}
                    folders={folders}
                    onClose={closeFolderPicker}
                    onPick={onPickFolderForNote}
                />

                <ConfirmDialog
                    open={!!pendingDeleteNoteId}
                    title={tr("Delete note?")}
                    body={tr("This cannot be undone.")}
                    loading={deleteNoteLoading}
                    onCancel={cancelDeleteNote}
                    onConfirm={() => void confirmDeleteNote()}
                    confirmLabel={tr("Delete")}
                />
            </Stack>
        </Box>
    );
}
