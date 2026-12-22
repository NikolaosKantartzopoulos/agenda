'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Card,
    CardContent,
    Divider,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Stack,
    TableCell,
    TableRow,
    Typography,
    useTheme,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArchiveIcon from '@mui/icons-material/Archive';
import UnarchiveIcon from '@mui/icons-material/Unarchive';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import SettingsIcon from '@mui/icons-material/Settings';
import type { NoteEntryDto } from '../_types/notes-types';
import MarkdownBody from '@/components/MarkdownBody';

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_CANCEL_PX = 10;

function isInteractiveTarget(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest('button:not([data-note-title]), a, input, textarea, [role="menuitem"]'));
}

type NoteCardProps = {
    note: NoteEntryDto;
    onEdit?: () => void;
    onDelete?: () => void;
    onToggleArchive?: () => void;
    onClick?: () => void;
    onChangeFolder?: () => void;
    onGoToFolder?: () => void;
    /** When set, shows a small expand control (hide on the dedicated full-screen note view page). */
    onOpenFullView?: () => void;
    layout?: 'default' | 'view' | 'row';
};

export function NoteCard({
    note, onEdit, onDelete, onToggleArchive, onClick, onChangeFolder, onGoToFolder,
    onOpenFullView, layout = 'default',
}: NoteCardProps) {
    const theme = useTheme();
    const isViewLayout = layout === 'view';
    const [actionsAnchorEl, setActionsAnchorEl] = React.useState<HTMLElement | null>(null);
    const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const didLongPress = React.useRef(false);
    const pointerStart = React.useRef<{ x: number; y: number } | null>(null);
    const menuId = `note-actions-${note.uuid}`;

    const hasActions = Boolean(
        onOpenFullView || onEdit || onDelete || onToggleArchive || onChangeFolder || onGoToFolder || note.body,
    );

    const handleCopyBody = React.useCallback(() => {
        if (!note.body) return;
        const text = note.body;
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        } else fallbackCopy(text);
    }, [note.body]);

    function fallbackCopy(text: string) {
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        } catch { }
    }

    const clearLongPressTimer = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
        pointerStart.current = null;
    };

    const handleNoteClick = (e: React.MouseEvent) => {
        if (didLongPress.current) {
            e.preventDefault();
            e.stopPropagation();
            didLongPress.current = false;
            return;
        }
        if (isInteractiveTarget(e.target)) return;
        if (e.shiftKey && onEdit) {
            e.preventDefault();
            onEdit();
            return;
        }
        onClick?.();
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
        if (!onEdit) return;
        if (isInteractiveTarget(e.target)) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        didLongPress.current = false;
        pointerStart.current = { x: e.clientX, y: e.clientY };
        longPressTimer.current = setTimeout(() => {
            didLongPress.current = true;
            onEdit();
        }, LONG_PRESS_MS);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (!pointerStart.current || !longPressTimer.current) return;
        const dx = e.clientX - pointerStart.current.x;
        const dy = e.clientY - pointerStart.current.y;
        if (dx * dx + dy * dy > LONG_PRESS_MOVE_CANCEL_PX * LONG_PRESS_MOVE_CANCEL_PX) {
            clearLongPressTimer();
        }
    };

    const handleContextMenu = (e: React.MouseEvent<HTMLElement>) => {
        if (!onEdit) return;
        e.preventDefault();
    };

    const handleOpenActions = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        clearLongPressTimer();
        setActionsAnchorEl(e.currentTarget);
    };

    const handleCloseActions = () => {
        setActionsAnchorEl(null);
    };

    const runMenuAction = (action?: () => void) => {
        setActionsAnchorEl(null);
        action?.();
    };

    React.useEffect(() => () => clearLongPressTimer(), []);

    const actionsButton = hasActions && (
        <IconButton
            size="small"
            onClick={handleOpenActions}
            aria-label={tr("Note actions")}
            aria-controls={actionsAnchorEl ? menuId : undefined}
            aria-haspopup="menu"
            aria-expanded={actionsAnchorEl ? 'true' : undefined}
            sx={{
                opacity: 0.7,
                '&:hover': { opacity: 1 },
            }}
        >
            <SettingsIcon fontSize="small" />
        </IconButton>
    );

    const actionsMenu = (
        <Menu
            id={menuId}
            anchorEl={actionsAnchorEl}
            open={Boolean(actionsAnchorEl)}
            onClose={handleCloseActions}
            onClick={(e) => e.stopPropagation()}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            {onOpenFullView && (
                <MenuItem onClick={() => runMenuAction(onOpenFullView)}>
                    <ListItemIcon>
                        <OpenInFullIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("View")}</ListItemText>
                </MenuItem>
            )}
            {onEdit && (
                <MenuItem onClick={() => runMenuAction(onEdit)}>
                    <ListItemIcon>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Edit")}</ListItemText>
                </MenuItem>
            )}
            {onGoToFolder && (
                <MenuItem onClick={() => runMenuAction(onGoToFolder)}>
                    <ListItemIcon>
                        <FolderOpenIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Open folder")}</ListItemText>
                </MenuItem>
            )}
            {note.body && (
                <MenuItem onClick={() => runMenuAction(handleCopyBody)}>
                    <ListItemIcon>
                        <ContentCopyIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Copy")}</ListItemText>
                </MenuItem>
            )}
            {onToggleArchive && (
                <MenuItem onClick={() => runMenuAction(onToggleArchive)}>
                    <ListItemIcon>
                        {note.archived
                            ? <UnarchiveIcon fontSize="small" color="warning" />
                            : <ArchiveIcon fontSize="small" />}
                    </ListItemIcon>
                    <ListItemText>{note.archived ? tr("Unarchive") : tr("Archive")}</ListItemText>
                </MenuItem>
            )}
            {onChangeFolder && (
                <MenuItem onClick={() => runMenuAction(onChangeFolder)}>
                    <ListItemIcon>
                        <DriveFileMoveIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Move")}</ListItemText>
                </MenuItem>
            )}
            {onDelete && <Divider />}
            {onDelete && (
                <MenuItem onClick={() => runMenuAction(onDelete)}>
                    <ListItemIcon>
                        <DeleteIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText sx={{ color: 'error.main' }}>{tr("Delete")}</ListItemText>
                </MenuItem>
            )}
        </Menu>
    );

    const interactionHandlers = {
        onClick: handleNoteClick,
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: clearLongPressTimer,
        onPointerLeave: clearLongPressTimer,
        onPointerCancel: clearLongPressTimer,
        onContextMenu: handleContextMenu,
    };
    const title = note.title || <i>{tr("Untitled Note")}</i>;

    if (layout === 'row') {
        return (
            <TableRow
                hover
                {...interactionHandlers}
                sx={{ cursor: 'pointer', userSelect: 'none', WebkitUserSelect: 'none' }}
            >
                <TableCell component="th" scope="row">
                    <Typography
                        component="button"
                        type="button"
                        data-note-title
                        variant="body2"
                        sx={{
                            bgcolor: 'transparent',
                            border: 0,
                            color: 'inherit',
                            cursor: 'pointer',
                            fontWeight: 600,
                            overflowWrap: 'anywhere',
                            p: 0,
                            textAlign: 'left',
                        }}
                    >
                        {title}
                    </Typography>
                </TableCell>
                <TableCell align="right" sx={{ py: 0.25, width: '1%' }}>
                    {actionsButton}
                    {actionsMenu}
                </TableCell>
            </TableRow>
        );
    }

    const textSelection = isViewLayout ? 'text' : onEdit ? 'none' : undefined;

    return (
        <Card
            variant="outlined"
            {...(!isViewLayout && interactionHandlers)}
            sx={{
                cursor: isViewLayout ? 'auto' : onClick || onEdit ? 'pointer' : 'default',
                position: 'relative',
                width: '100%',
                borderRadius: 3,
                bgcolor: 'background.paper',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s',
                ...(!isViewLayout && {
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: theme.shadows[4],
                        borderColor: 'primary.light',
                    },
                }),
                minHeight: isViewLayout ? 0 : 200,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                overflow: isViewLayout ? 'visible' : undefined,
                userSelect: textSelection,
                WebkitUserSelect: textSelection,
            }}
        >
            <CardContent
                sx={{
                    pb: isViewLayout ? 10 : 8,
                    '&:last-child': { pb: isViewLayout ? 10 : 8 },
                    flexGrow: isViewLayout ? 0 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: isViewLayout ? 'visible' : undefined,
                }}
            >
                <Stack spacing={0.5} sx={{ overflow: isViewLayout ? 'visible' : undefined }}>
                    <Stack
                        direction="row"
                        spacing={0}
                        sx={{
                            alignItems: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <Typography
                            component={isViewLayout ? 'h1' : 'h2'}
                            variant="body1"
                            sx={{
                                flexGrow: 1,
                                fontWeight: 600,
                                lineHeight: isViewLayout ? 1.35 : 1.5,
                                ...(isViewLayout && { whiteSpace: 'normal', wordBreak: 'break-word' }),
                            }}
                            noWrap={!isViewLayout}
                            title={note.title}
                        >
                            {title}
                        </Typography>

                        {actionsButton}
                    </Stack>

                    <Divider />

                    {note.body && (
                        <MarkdownBody
                            sx={{
                                overflow: isViewLayout ? 'visible' : 'hidden',
                                maxHeight: isViewLayout ? 'none' : '11.25rem',
                            }}
                        >
                            {note.body}
                        </MarkdownBody>
                    )}
                </Stack>
            </CardContent>
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 0.5,
                    display: 'flex',
                    gap: 0.5,
                    opacity: 0.85,
                    transition: 'opacity 0.2s',
                    '&:hover': { opacity: 1 },
                }}
            >
                {onGoToFolder && (
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); onGoToFolder(); }} title={tr("Open Folder")}>
                        <FolderOpenIcon fontSize="small" />
                    </IconButton>
                )}
                {onGoToFolder && <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />}
                {note.body && (
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleCopyBody(); }} title={tr("Copy")}>
                        <ContentCopyIcon fontSize="small" />
                    </IconButton>
                )}
                {onToggleArchive && (
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); onToggleArchive(); }} title={note.archived ? tr("Unarchive") : tr("Archive")}>
                        {note.archived ? <UnarchiveIcon fontSize="small" color="warning" /> : <ArchiveIcon fontSize="small" />}
                    </IconButton>
                )}
                {onChangeFolder && (
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); onChangeFolder(); }} title={tr("Move")}>
                        <DriveFileMoveIcon fontSize="small" />
                    </IconButton>
                )}
            </Box>
            {actionsMenu}
        </Card>
    );
}
