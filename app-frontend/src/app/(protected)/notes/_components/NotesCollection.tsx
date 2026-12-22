'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableContainer,
    Typography,
} from '@mui/material';
import { NoteCard } from './NoteCard';
import { NoteEntryDto } from '../_types/notes-types';
import type { NotesViewMode } from '../_hooks/useNotesViewMode';

type Props = {
    notes: NoteEntryDto[];
    viewMode: NotesViewMode;
    onEditNote: (id: string) => void;
    onViewNote: (id: string) => void;
    onToggleArchive: (id: string) => void;
    onDeleteNote: (id: string) => void;
    onChangeFolder: (id: string) => void;
    onGoToFolder: (folderId: string) => void;
};

export function NotesCollection({
    notes,
    viewMode,
    onEditNote,
    onViewNote,
    onToggleArchive,
    onDeleteNote,
    onChangeFolder,
    onGoToFolder,
}: Props) {
    const isList = viewMode === 'list';

    const displayedNotes = React.useMemo(() => {
        if (isList) {
            return [...notes].sort((a, b) => {
                const titleA = a.title?.trim() || tr("Untitled Note");
                const titleB = b.title?.trim() || tr("Untitled Note");
                return titleA.localeCompare(titleB, undefined, { sensitivity: 'base' });
            });
        }
        return notes;
    }, [notes, isList]);

    if (displayedNotes.length === 0) {
        return (
            <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    {tr("No notes found.")}
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                    {tr("Try adjusting your search or adding a new note.")}
                </Typography>
            </Box>
        );
    }

    const entries = displayedNotes.map((note) => (
        <NoteCard
            key={note.uuid}
            note={note}
            layout={isList ? 'row' : 'default'}
            onClick={() => onViewNote(note.uuid)}
            onOpenFullView={() => onViewNote(note.uuid)}
            onEdit={() => onEditNote(note.uuid)}
            onToggleArchive={() => onToggleArchive(note.uuid)}
            onDelete={() => onDeleteNote(note.uuid)}
            onChangeFolder={() => onChangeFolder(note.uuid)}
            onGoToFolder={
                note.primaryFolderUuid
                    ? () => onGoToFolder(note.primaryFolderUuid!)
                    : undefined
            }
        />
    ));

    if (isList) {
        return (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small" aria-label={tr("Notes")}>
                    <TableBody>{entries}</TableBody>
                </Table>
            </TableContainer>
        );
    }

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 1,
            }}
        >
            {entries}
        </Box>
    );
}
