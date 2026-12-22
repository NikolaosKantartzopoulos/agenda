'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {Stack, InputAdornment, Box, IconButton, Menu, MenuItem, ListItemText} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import SettingsIcon from '@mui/icons-material/Settings';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import type { NotesViewMode } from '../_hooks/useNotesViewMode';

type Props = {
    searchTerm: string;
    onSearchChange: (val: string) => void;
    onCreateFolder: () => void;
    onCreateNote: () => void;
    showArchived: boolean;
    onToggleShowArchived: () => void;
    viewMode: NotesViewMode;
    onToggleView: () => void;
};

export function NotesActionBar({ searchTerm, onSearchChange, onCreateFolder, onCreateNote, showArchived, onToggleShowArchived, viewMode, onToggleView }: Props) {
    const pageSearchRef = usePageSearchInputRef();
    const t = useT();
    const [menuAnchor, setMenuAnchor] = React.useState<null | HTMLElement>(null);
    const menuOpen = Boolean(menuAnchor);

    const closeMenu = () => setMenuAnchor(null);

    return (
        <Stack
            direction={{ xs: 'row', sm: 'row' }}
            spacing={1}
            sx={{
                alignItems: 'stretch',
                mt: 1,
                mb: 1
            }}>
            <SearchField
                fullWidth
                size="small"
                placeholder={t('common.search')}
                value={searchTerm}
                onValueChange={onSearchChange}
                inputRef={pageSearchRef}
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" fontSize="small" />
                            </InputAdornment>
                        ),
                        sx: { flex: 1, borderRadius: 2, bgcolor: 'background.paper' }
                    }
                }}
            />
            <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                    color="primary"
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    aria-label={tr("Notes actions")}
                    aria-controls={menuOpen ? 'notes-actions-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={menuOpen ? 'true' : undefined}
                    sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                >
                    <SettingsIcon />
                </IconButton>
                <Menu
                    id="notes-actions-menu"
                    anchorEl={menuAnchor}
                    open={menuOpen}
                    onClose={closeMenu}
                >
                    <MenuItem onClick={() => { closeMenu(); onCreateFolder(); }}>
                        <ListItemText><span aria-hidden="true">📁 </span>{tr("New folder")}</ListItemText>
                    </MenuItem>
                    <MenuItem onClick={() => { closeMenu(); onToggleShowArchived(); }}>
                        <ListItemText><span aria-hidden="true">🗄️ </span>{showArchived ? tr("Hide archived") : tr("See archived")}</ListItemText>
                    </MenuItem>
                    <MenuItem onClick={() => { closeMenu(); onToggleView(); }}>
                        <ListItemText><span aria-hidden="true">🔄 </span>{tr("Toggle view")}</ListItemText>
                    </MenuItem>
                </Menu>

                <IconButton
                    color="primary"
                    onClick={onCreateNote}
                    aria-label={tr("Create note")}
                    sx={{ backgroundColor: 'action.selected', borderRadius: 2 }}
                >
                    <NoteAddIcon />
                </IconButton>
            </Box>
        </Stack>
    );
}
