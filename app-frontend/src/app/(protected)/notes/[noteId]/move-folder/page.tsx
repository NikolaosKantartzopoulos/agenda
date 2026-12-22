'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Divider,
    ListItemButton,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { useParams } from 'next/navigation';

import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import type { NoteEntryId, NoteFolderId } from '../../_types/notes-types';
import { useMoveNoteFolderPage } from '../../_hooks/useMoveNoteFolderPage';
import MarkdownBody from '@/components/MarkdownBody';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function MoveNoteFolderPage() {
    const params = useParams<{ noteId: string }>();
    const noteId = params.noteId as NoteEntryId;

    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        note,
        folders,
        currentFolderId,
        loading,
        moving,
        error,
        handleMoveToFolder,
        handleCancel,
    } = useMoveNoteFolderPage(noteId);
    const { userStyleForMatchingLabel } = useTeamUserColors();

    // Guards
    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Not available")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("You need to be signed in and have an active team selected.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    if (!note) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Note not found")}
                    </Typography>
                    {error && (
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>
                            {error.message}
                        </Typography>
                    )}
                    <Box sx={{ mt: 2 }}>
                        <Button variant="contained" onClick={handleCancel}>

                            {tr("Back to notes")}
                        </Button>
                    </Box>
                </Paper>
            </Box>
        );
    }

    const currentFolder = folders.find((f) => f.uuid === currentFolderId) ?? null;
    const currentFolderUserFill = currentFolder
        ? userStyleForMatchingLabel(currentFolder.title)
        : null;

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, width: '100%' }}>
            <Paper sx={{ p: { xs: 2, md: 2 }, maxWidth: 720, width: '100%' }} elevation={3}>
                <Stack spacing={3}>
                    {/* Header */}
                    <Box>
                        <Typography variant="body1" gutterBottom>

                            {tr("Move note to another folder")}
                        </Typography>
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>

                            {tr("Choose a new folder for this note. The note will be removed from its current folder and placed in the one you select.")}
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity={error.severity ?? 'error'}>
                            {error.message ||
                                tr("Something went wrong while moving the note.")}
                        </Alert>
                    )}

                    <Stack spacing={3} sx={{ alignItems: 'flex-start', width: '100%' }}>
                        <Box sx={{ width: '100%' }}>
                            <Typography variant="subtitle2" gutterBottom sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Choose a new folder")}
                            </Typography>

                            {folders.length === 0 ? (
                                <Typography variant="body2" sx={{
                                    color: "text.secondary"
                                }}>

                                    {tr("You don&apos;t have any folders yet.")}
                                </Typography>
                            ) : (
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        width: '100%',
                                        maxHeight: 360,
                                        overflowY: 'auto',
                                        p: 1,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(2, 1fr)',
                                            gap: 1,
                                            width: '100%',
                                        }}
                                    >
                                        {folders.map((folder) => {
                                            const isCurrent = folder.uuid === currentFolderId;
                                            const userFill = userStyleForMatchingLabel(folder.title);

                                            return (
                                                <ListItemButton
                                                    key={folder.uuid}
                                                    disabled={moving || isCurrent}
                                                    onClick={() =>
                                                        handleMoveToFolder(folder.uuid as NoteFolderId)
                                                    }
                                                    sx={(theme) => {
                                                        if (userFill) {
                                                            return {
                                                                alignItems: 'flex-start',
                                                                width: '100%',
                                                                borderRadius: 1,
                                                                fontWeight: isCurrent ? 600 : 500,
                                                                ...userFill,
                                                                color: '#fff',
                                                                border: '1px solid',
                                                                borderColor: userFill.backgroundColor,
                                                                '&:hover': {
                                                                    ...userFill,
                                                                    color: '#fff',
                                                                    borderColor: userFill.backgroundColor,
                                                                    filter: 'brightness(0.92)',
                                                                },
                                                                '&.Mui-disabled': {
                                                                    ...userFill,
                                                                    color: '#fff',
                                                                    opacity: 0.72,
                                                                },
                                                                transition: 'filter 0.15s ease, opacity 0.15s ease',
                                                            };
                                                        }

                                                        return {
                                                            alignItems: 'flex-start',
                                                            width: '100%',
                                                            borderRadius: 1,
                                                            bgcolor: isCurrent
                                                                ? theme.palette.action.selected
                                                                : 'background.paper',
                                                            border: '1px solid',
                                                            borderColor: isCurrent
                                                                ? theme.palette.primary.main
                                                                : theme.palette.divider,
                                                            borderLeft: isCurrent
                                                                ? `4px solid ${theme.palette.primary.main}`
                                                                : undefined,
                                                            '&:hover': {
                                                                bgcolor: isCurrent
                                                                    ? theme.palette.action.selected
                                                                    : theme.palette.action.hover,
                                                                borderColor: isCurrent
                                                                    ? theme.palette.primary.main
                                                                    : theme.palette.text.disabled,
                                                            },
                                                            transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                                        };
                                                    }}
                                                >
                                                    <ListItemText
                                                        primary={
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    fontWeight: isCurrent ? 600 : userFill ? 500 : 400,
                                                                    color: userFill ? '#fff' : 'inherit',
                                                                }}
                                                            >
                                                                {folder.title}
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItemButton>
                                            );
                                        })}
                                    </Box>
                                </Paper>
                            )}
                        </Box>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                minWidth: 0,
                                width: '100%',
                            }}
                        >
                            <Typography variant="subtitle2" sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Note")}
                            </Typography>

                            <Typography
                                variant="body1"
                                sx={{ mt: 0.5 }}
                                gutterBottom
                            >
                                {note.title}
                            </Typography>

                            {note.body && (
                                <MarkdownBody sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                    {note.body}
                                </MarkdownBody>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="subtitle2" sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Current folder")}
                            </Typography>

                            {currentFolder ? (
                                <Chip
                                    size="small"
                                    label={currentFolder.title}
                                    sx={{
                                        mt: 1,
                                        ...(currentFolderUserFill
                                            ? { ...currentFolderUserFill, color: '#fff' }
                                            : {}),
                                    }}
                                />
                            ) : (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: "text.secondary",
                                        mt: 1
                                    }}>

                                    {tr("This note is not currently assigned to a folder.")}
                                </Typography>
                            )}
                        </Paper>
                    </Stack>

                    {/* Footer actions */}
                    <Stack direction="row" spacing={2} sx={{
                        justifyContent: "flex-end"
                    }}>
                        <Button
                            variant="outlined"
                            onClick={handleCancel}
                            disabled={moving}
                        >

                            {tr("Cancel")}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
