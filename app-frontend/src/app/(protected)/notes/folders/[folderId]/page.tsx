'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert, Box, Divider, IconButton, Menu, MenuItem, Paper, Stack, TextField, Typography, Container, useMediaQuery, useTheme
} from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import SettingsIcon from '@mui/icons-material/Settings';
import { FolderListRow } from '../../_components/FolderListRow';
import { NotesCollection } from '../../_components/NotesCollection';
import type { NoteFolderId } from '../../_types/notes-types';
import { useNotesFolderPage } from '@/app/(protected)/notes/_hooks/useNotesFolderPage';
import { useNotesHomePage } from "@/app/(protected)/notes/_hooks/useNotesHomePage";
import { useNotesViewMode } from '@/app/(protected)/notes/_hooks/useNotesViewMode';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import SearchIcon from '@mui/icons-material/Search';
import { Tooltip, InputAdornment } from '@mui/material';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

export default function NotesFolderPage() {
    const t = useT();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const params = useParams<{ folderId: string }>();
    const folderId = params.folderId as NoteFolderId;
    const router = useRouter()

    const {
        isLoaded, isAuthenticated, activeTeamId, folder, notes, visibleNotes,
        loading, error, deletingFolder, deletingNoteIds, searchTerm, setSearchTerm,
        showArchived, setShowArchived, handleCreateNote, handleDeleteFolder,
        pendingDeleteFolder, cancelDeleteFolder, confirmDeleteFolder,
        handleDeleteNote, pendingDeleteNoteId, cancelDeleteNote, confirmDeleteNote,
        deleteNoteLoading, handleEditNote, handleToggleNoteArchive, handleRenameFolderTitle
    } = useNotesFolderPage(folderId);
    const pageSearchRef = usePageSearchInputRef();

    const { folders, handleOpenFolder } = useNotesHomePage();

    const [editingTitle, setEditingTitle] = React.useState(false);
    const [draftTitle, setDraftTitle] = React.useState(folder?.title ?? '');
    const [viewMode, setViewMode] = useNotesViewMode();
    const [folderMenuAnchor, setFolderMenuAnchor] = React.useState<HTMLElement | null>(null);

    React.useEffect(() => { if (!editingTitle) setDraftTitle(folder?.title ?? ''); }, [folder?.title, editingTitle]);

    if (!isLoaded || loading) return <LoadingSpinner centered sx={{ mt: 8 }} />;

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{
                        fontWeight: 600
                    }}>{tr("Access Restricted")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>{tr("Please sign in and select an active team.")}</Typography>
                </Paper>
            </Container>
        );
    }

    const folderTitle = folder?.title ?? tr("Folder");
    const singleRowHeader = !isMobile || Array.from(folderTitle.trim().normalize()).length <= 6;

    const folderHeading = editingTitle ? (
        <TextField
            fullWidth={singleRowHeader}
            size="small"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            autoFocus
            onBlur={async () => {
                const trimmed = draftTitle.trim();
                if (!trimmed || trimmed === folderTitle) {
                    setDraftTitle(folderTitle); setEditingTitle(false); return;
                }
                try { await handleRenameFolderTitle(trimmed); } finally { setEditingTitle(false); }
            }}
            onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                if (e.key === 'Escape') { setDraftTitle(folderTitle); setEditingTitle(false); }
            }}
            sx={{ flex: 1, minWidth: 0 }}
            slotProps={{
                input: { sx: { borderRadius: 2 } }
            }}
        />
    ) : (
        <Typography
            variant="body1"
            noWrap
            title={folderTitle}
            sx={{
                fontWeight: 700,
                letterSpacing: '-0.01em',
                minWidth: 0,
            }}
        >
            {folderTitle}
        </Typography>
    );

    const searchField = (
        <SearchField
            fullWidth={!singleRowHeader}
            sx={singleRowHeader ? {
                flex: 1,
                minWidth: 0,
                '& .MuiOutlinedInput-input': {
                    boxSizing: 'border-box',
                    height: '100%',
                },
            } : undefined}
            size="small"
            placeholder={t('common.search')}
            value={searchTerm}
            onValueChange={setSearchTerm}
            inputRef={pageSearchRef}
            slotProps={{
                input: {
                    sx: { borderRadius: 2 },
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon color="action" fontSize="small" />
                        </InputAdornment>
                    ),
                },
            }}
        />
    );

    const addNoteButton = (
        <Stack
            direction="row"
            spacing={0.25}
            sx={{
                flexShrink: 0,
                bgcolor: 'action.hover',
                px: 0.25,
                py: singleRowHeader ? 0 : 0.25,
                borderRadius: 2,
            }}
        >
            <Tooltip title={tr("Add Note")}>
                <IconButton
                    size="small"
                    onClick={handleCreateNote}
                    disabled={deletingFolder}
                    color="primary"
                    aria-label={tr("Add note")}
                >
                    <NoteAddIcon fontSize="small" />
                </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ my: 0.5, mx: 0.25 }} />
        </Stack>
    );

    const folderActionsButton = (
        <Tooltip title={tr("Folder actions")}>
            <IconButton
                size="small"
                onClick={(event) => setFolderMenuAnchor(event.currentTarget)}
                aria-label={tr("Folder actions")}
                aria-haspopup="menu"
                aria-expanded={Boolean(folderMenuAnchor) || undefined}
            >
                <SettingsIcon fontSize="small" />
            </IconButton>
        </Tooltip>
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Stack spacing={1}>

                {/* Folder Strip */}
                {folders && folders.length > 0 && (
                    <FolderListRow
                        folders={folders}
                        onOpenFolder={handleOpenFolder}
                        selectedFolderId={folderId}
                    />
                )}

                {/* Header Container */}
                <Paper
                    variant="elevation"
                    elevation={0}
                    sx={{ borderRadius: 3, bgcolor: 'background.paper' }}
                >
                    {singleRowHeader ? (
                        <Stack
                            direction="row"
                            sx={{
                                alignItems: 'center',
                                gap: 0.75,
                                '& .MuiOutlinedInput-root, & .MuiIconButton-root': { height: 34 },
                                '& .MuiOutlinedInput-input': { py: 0 },
                            }}
                        >
                            <Box
                                sx={{
                                    flex: editingTitle ? '1 1 7rem' : '0 0 auto',
                                    minWidth: 0,
                                    maxWidth: { md: '40%' },
                                }}
                            >
                                {folderHeading}
                            </Box>
                            {searchField}
                            {addNoteButton}
                            {folderActionsButton}
                        </Stack>
                    ) : (
                        <>
                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5, minWidth: 0 }}
                            >
                                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0, flex: 1 }}>
                                    {folderHeading}
                                </Stack>
                                {folderActionsButton}
                            </Stack>
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                {searchField}
                                {addNoteButton}
                            </Stack>
                        </>
                    )}

                    <Menu
                        anchorEl={folderMenuAnchor}
                        open={Boolean(folderMenuAnchor)}
                        onClose={() => setFolderMenuAnchor(null)}
                    >
                        <MenuItem
                            disabled={deletingFolder || editingTitle}
                            onClick={() => {
                                setFolderMenuAnchor(null);
                                setEditingTitle(true);
                            }}
                        >
                            <Box component="span" aria-hidden="true" sx={{ mr: 1 }}>✏️</Box>
                            {tr("Rename folder")}
                        </MenuItem>
                        <MenuItem
                            disabled={deletingFolder}
                            onClick={() => {
                                setFolderMenuAnchor(null);
                                setShowArchived((prev) => !prev);
                            }}
                        >
                            <Box component="span" aria-hidden="true" sx={{ mr: 1 }}>📦</Box>
                            {showArchived ? tr("Hide archived") : tr("Show archived")}
                        </MenuItem>
                        <MenuItem
                            disabled={deletingFolder}
                            onClick={() => {
                                setFolderMenuAnchor(null);
                                setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'));
                            }}
                        >
                            <Box component="span" aria-hidden="true" sx={{ mr: 1 }}>{viewMode === 'grid' ? '☷' : '▦'}</Box>
                            {viewMode === 'grid' ? tr("Switch to list") : tr("Switch to grid")}
                        </MenuItem>
                        <Divider />
                        <MenuItem
                            disabled={deletingFolder}
                            onClick={() => {
                                setFolderMenuAnchor(null);
                                handleDeleteFolder();
                            }}
                            sx={{ color: 'error.main' }}
                        >
                            <Box component="span" aria-hidden="true" sx={{ mr: 1 }}>🗑️</Box>
                            {tr("Delete folder")}
                        </MenuItem>
                    </Menu>

                    {error && (
                        <Alert severity={error.severity ?? 'error'} sx={{ mt: 1.5, borderRadius: 2 }}>
                            {error.message}
                        </Alert>
                    )}
                </Paper>

                {/* Notes Output */}
                <Box>
                    {visibleNotes.length === 0 && !error && (
                        <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                            <Typography variant="body1" sx={{
                                color: "text.secondary"
                            }}>
                                {notes.length === 0 ? tr("This folder is empty. Click \"Add Note\" to get started.") : tr("No notes match your search.")}
                            </Typography>
                        </Box>
                    )}

                    {visibleNotes.length > 0 && (
                        <NotesCollection
                            notes={visibleNotes}
                            viewMode={viewMode}
                            onViewNote={(id) => router.push(`/notes/${encodeURIComponent(id)}`)}
                            onEditNote={handleEditNote}
                            onDeleteNote={(id) => {
                                if (!deletingNoteIds.has(id)) handleDeleteNote(id);
                            }}
                            onToggleArchive={handleToggleNoteArchive}
                            onChangeFolder={(id) => router.push(`/notes/${encodeURIComponent(id)}/move-folder`)}
                            onGoToFolder={(id) => router.push(`/notes/folders/${encodeURIComponent(id)}`)}
                        />
                    )}
                </Box>
            </Stack>

            <ConfirmDialog
                open={pendingDeleteFolder}
                title={tr("Delete folder?")}
                body={tr("Delete this folder and all notes that exist only inside it? This cannot be undone.")}
                loading={deletingFolder}
                onCancel={cancelDeleteFolder}
                onConfirm={() => void confirmDeleteFolder()}
                confirmLabel={tr("Delete")}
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
        </Box>
    );
}
