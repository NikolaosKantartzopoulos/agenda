'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import SettingsIcon from '@mui/icons-material/Settings';

import type { EventEntryDto } from '../_types/calendar-types';
import { formatDateTime } from '@/lib/ui/formatDateTime';
import { useState } from 'react';
import { InfoIcon } from 'lucide-react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import MarkdownBody from '@/components/MarkdownBody';
import { EventDateInfoDialog } from './EventDateInfoDialog';

/** same seasonal bg helper you already had */
function getSeasonBg(value: string | null | undefined): string | undefined {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return undefined;

    const month = date.getMonth(); // 0-11

    // winter: Dec, Jan, Feb
    if (month === 11 || month === 0 || month === 1) {
        return 'rgba(33, 150, 243, 0.15)'; // light blue
    }
    // spring: Mar, Apr, May
    if (month >= 2 && month <= 4) {
        return 'rgba(76, 175, 80, 0.15)'; // light green
    }
    // summer: Jun, Jul, Aug
    if (month >= 5 && month <= 7) {
        return 'rgba(255, 255, 0, 0.28)'; // light yellow
    }
    // autumn: Sep, Oct, Nov
    return 'rgba(255, 152, 0, 0.16)'; // light orange
}

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_CANCEL_PX = 10;

function isInteractiveTarget(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest('button, a, input, textarea, [role="menuitem"]'));
}

type EventCardProps = {
    ev: EventEntryDto;
    now: Date;
    onViewClick?: (eventId: string) => void;
    onEditClick?: (eventId: string, event2?: React.MouseEvent) => void;
    onDeleteClick?: (eventId: string, title: string | null | undefined, event3: React.MouseEvent) => void;

    // transfer/move
    onTransferClick?: (eventId: string, currentSeriesId: string | null | undefined, event4: React.MouseEvent) => void;

    /** Toggle auto-delete-after-start (cog menu, non-compact only). */
    onToggleMarkedForDeletion?: (eventId: string, markedForDeletion: boolean) => void;

    /** color helper from useTeamUserColors */
    colorForUser?: (username?: string | null) => string;
    compact?: boolean;
    titleFontSizeScale?: number;
};

/**
 * Build vertical strip style based on participant usernames.
 * - 0 users: transparent strip
 * - 1 user: full strip that user's color
 * - 2 users: top/bottom split 50/50
 * - 3+ users: split into 3 segments
 */
function buildParticipantStripStyle(
    usernames: string[],
    colorForUser?: (username?: string | null) => string
) {
    if (!usernames.length || !colorForUser) {
        return { backgroundColor: 'transparent' } as const;
    }

    const unique = Array.from(new Set(usernames));
    const maxSegments = 3;
    const limited = unique.slice(0, maxSegments);
    const colors = limited.map((u) => colorForUser(u));

    if (colors.length === 1) {
        return { backgroundColor: colors[0] } as const;
    }

    const step = 100 / colors.length;
    const stops: string[] = [];
    colors.forEach((c, idx) => {
        const start = idx * step;
        const end = (idx + 1) * step;
        stops.push(`${c} ${start}%`, `${c} ${end}%`);
    });

    return { backgroundImage: `linear-gradient(to bottom, ${stops.join(', ')})` } as const;
}

export function EventCard({
                              ev,
                              now,
                              onViewClick,
                              onEditClick,
                              onDeleteClick,
                              onTransferClick,
                              onToggleMarkedForDeletion,
                              colorForUser,
                              compact = false,
                              titleFontSizeScale = 1,
                          }: EventCardProps) {
    const [showEventNote, setShowEventNote] = useState(false);
    const [actionsAnchorEl, setActionsAnchorEl] = useState<HTMLElement | null>(null);
    const [dateInfoOpen, setDateInfoOpen] = useState(false);
    const ignoreCardClick = React.useRef(false);
    const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const didLongPress = React.useRef(false);
    const pointerStart = React.useRef<{ x: number; y: number } | null>(null);
    const eventDate = ev.eventDateTime ? new Date(ev.eventDateTime) : null;
    const isTodayEvent = React.useMemo(() => {
        if (!eventDate) return false;

        return (
            eventDate.getFullYear() === now.getFullYear() &&
            eventDate.getMonth() === now.getMonth() &&
            eventDate.getDate() === now.getDate()
        );
    }, [eventDate, now]);
    const isPast = eventDate ? eventDate < now : false;
    const seasonBg = getSeasonBg(ev.eventDateTime);

    const participantUsernames: string[] = ev.participantUsernames ?? [];
    const stripStyle = buildParticipantStripStyle(participantUsernames, colorForUser);
    const hasActions = Boolean(onTransferClick || onEditClick || onDeleteClick);

    const closeDateInfo = () => {
        // The click that dismisses the dialog can land on this card once the
        // overlay unmounts. Ignore that click so it only closes the dialog.
        ignoreCardClick.current = true;
        setDateInfoOpen(false);
        setTimeout(() => {
            ignoreCardClick.current = false;
        }, 0);
    };

    const handleCardClick = (e: React.MouseEvent) => {
        if (dateInfoOpen || ignoreCardClick.current) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        if (didLongPress.current) {
            e.preventDefault();
            e.stopPropagation();
            didLongPress.current = false;
            return;
        }
        if (isInteractiveTarget(e.target)) return;
        if (e.shiftKey && onEditClick) {
            e.preventDefault();
            onEditClick(ev.eventEntryId, e);
            return;
        }
        onViewClick?.(ev.eventEntryId);
    };

    const clearLongPressTimer = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
        pointerStart.current = null;
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
        if (!onEditClick) return;
        if (isInteractiveTarget(e.target)) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        didLongPress.current = false;
        pointerStart.current = { x: e.clientX, y: e.clientY };
        longPressTimer.current = setTimeout(() => {
            didLongPress.current = true;
            onEditClick(ev.eventEntryId);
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
        // Suppress browser / long-press context menu. Long-press edits via the
        // pointer timer; the settings button opens the actions menu.
        e.preventDefault();
        e.stopPropagation();
    };

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActionsAnchorEl(null);
        onEditClick?.(ev.eventEntryId, e);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActionsAnchorEl(null);
        onDeleteClick?.(ev.eventEntryId, ev.eventTitle, e);
    };

    const handleTransfer = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActionsAnchorEl(null);
        onTransferClick?.(ev.eventEntryId, ev.eventSeriesId, e);
    };

    const handleToggleMarkedForDeletion = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActionsAnchorEl(null);
        onToggleMarkedForDeletion?.(ev.eventEntryId, !ev.markedForDeletion);
    };

    const handleOpenActions = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setActionsAnchorEl(e.currentTarget);
    };

    const handleCloseActions = () => {
        setActionsAnchorEl(null);
    };

    const handleToggleNote = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowEventNote(!showEventNote);
    };

    React.useEffect(() => () => clearLongPressTimer(), []);

    const daysRemaining = React.useMemo(() => {
        if (!eventDate) return null;

        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfEventDay = new Date(
            eventDate.getFullYear(),
            eventDate.getMonth(),
            eventDate.getDate()
        );

        const diffMs = startOfEventDay.getTime() - startOfToday.getTime();
        return Math.round(diffMs / (1000 * 60 * 60 * 24));
    }, [eventDate, now]);

    const notifyDate = ev.notifyDateTime ? new Date(ev.notifyDateTime) : null;
    const isNotifyPast = notifyDate ? notifyDate < now : true; // null notify => treat as "past/invalid"
    const shouldShowNotify = !isPast && !!notifyDate && !isNotifyPast;

    const formattedEventDate = formatDateTime(ev.eventDateTime);
    const eventDateTextSx = {
        lineHeight: 1.3,
    } as const;

    const openDateInfo = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDateInfoOpen(true);
    };

    const actionsMenu = (
        <Menu
            id={`event-actions-${ev.eventEntryId}`}
            anchorEl={actionsAnchorEl}
            open={Boolean(actionsAnchorEl)}
            onClose={handleCloseActions}
            onClick={(e) => e.stopPropagation()}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
            {onTransferClick && (
                <MenuItem onClick={handleTransfer}>
                    <ListItemIcon>
                        <DriveFileMoveIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Move to folder")}</ListItemText>
                </MenuItem>
            )}
            {onEditClick && (
                <MenuItem onClick={handleEdit}>
                    <ListItemIcon>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Edit")}</ListItemText>
                </MenuItem>
            )}
            {onDeleteClick && (
                <MenuItem onClick={handleDelete}>
                    <ListItemIcon>
                        <DeleteIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Delete")}</ListItemText>
                </MenuItem>
            )}
            {!compact && onToggleMarkedForDeletion && (
                <MenuItem onClick={handleToggleMarkedForDeletion}>
                    <ListItemIcon>
                        <DeleteOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>
                        {ev.markedForDeletion ? tr("Cancel auto-delete") : tr("Auto-delete after start")}
                    </ListItemText>
                </MenuItem>
            )}
        </Menu>
    );

    return (
        <Box
            onClick={handleCardClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={clearLongPressTimer}
            onPointerLeave={clearLongPressTimer}
            onPointerCancel={clearLongPressTimer}
            onContextMenu={handleContextMenu}
            sx={{
                position: 'relative',
                borderRadius: compact ? 1 : 2,
                overflow: 'visible',
                minWidth: 0,
                maxWidth: '100%',
                border: isTodayEvent ? '2px solid' : '1px solid',
                borderColor: isTodayEvent ? 'error.main' : 'divider',
                animation: isTodayEvent ? 'todayBuzz 2.2s ease-in-out infinite' : 'none',
                transition: 'box-shadow 200ms ease, border-color 200ms ease',
                '&:hover': isTodayEvent
                    ? { boxShadow: '0 0 0 4px rgba(211, 47, 47, 0.25)' }
                    : {},
                '@keyframes todayBuzz': {
                    '0%': { boxShadow: '0 0 0 0 rgba(211, 47, 47, 0.0)' },
                    '50%': { boxShadow: '0 0 0 6px rgba(211, 47, 47, 0.18)' },
                    '100%': { boxShadow: '0 0 0 0 rgba(211, 47, 47, 0.0)' },
                },
                opacity: isPast ? 0.6 : 1,
                display: 'flex',
                flexDirection: 'row',
                alignItems: compact ? 'center' : 'stretch',
                gap: compact ? '2px' : 1.5,
                cursor: onViewClick || onEditClick ? 'pointer' : 'default',
                bgcolor: seasonBg,
                pl: 2,
                pr: compact ? '2px' : 0.5,
                py: compact ? 0.4 : 0.15,
                userSelect: onEditClick ? 'none' : undefined,
                WebkitUserSelect: onEditClick ? 'none' : undefined,
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: compact ? 8 : 12,
                    borderRadius: compact ? '4px 0 0 4px' : '4px 0 0 4px',
                    ...stripStyle,
                }}
            />
            {compact && ev.note?.trim() && (
                <InfoOutlinedIcon
                    titleAccess={tr("Event has body text")}
                    aria-label={tr("Event has body text")}
                    sx={{
                        position: 'absolute',
                        top: -5,
                        right: -5,
                        zIndex: 1,
                        fontSize: 13,
                        color: 'text.secondary',
                        bgcolor: 'background.paper',
                        borderRadius: '50%',
                        pointerEvents: 'none',
                    }}
                />
            )}
            {compact ? (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <Typography
                        variant="subtitle2"
                        noWrap
                        title={ev.eventTitle ?? ''}
                        sx={{
                            ...eventDateTextSx,
                            '--app-font-size-scale': titleFontSizeScale,
                            fontWeight: 400,
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        {ev.eventTitle}
                    </Typography>
                    <Typography
                        data-small-text
                        noWrap
                        title={formattedEventDate}
                        onClick={openDateInfo}
                        sx={{
                            color: 'text.secondary',
                            flexShrink: 0,
                            cursor: 'pointer',
                            ...eventDateTextSx,
                            '&:hover': { color: 'primary.main' },
                        }}
                    >
                        {formattedEventDate}
                    </Typography>
                </Box>
            ) : (
                <>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            flex: 1,
                            minWidth: 0,
                        }}
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 1,
                                    minWidth: 0,
                                }}
                            >
                                <Typography
                                    variant="subtitle2"
                                    title={ev.eventTitle ?? ''}
                                    sx={{
                                        '--app-font-size-scale': titleFontSizeScale,
                                        fontWeight: 600,
                                        flexGrow: 1,
                                        minWidth: 0,
                                        overflowWrap: 'anywhere',
                                        lineHeight: 1.3,
                                    }}
                                >
                                    {ev.eventTitle}
                                </Typography>

                                <Stack direction="row" spacing={0.15} sx={{ flexShrink: 0 }}>
                                    {ev.note && ev.note.trim().length > 0 && (
                                        <IconButton
                                            size="small"
                                            onClick={handleToggleNote}
                                            aria-label={tr("Toggle note")}
                                            color={showEventNote ? 'primary' : 'default'}
                                        >
                                            {showEventNote ? <InfoIcon fontSize="small" /> : <InfoOutlinedIcon fontSize="small" />}
                                        </IconButton>
                                    )}
                                    {hasActions && (
                                        <IconButton
                                            size="small"
                                            onClick={handleOpenActions}
                                            aria-label={tr("Event actions")}
                                            aria-controls={actionsAnchorEl ? `event-actions-${ev.eventEntryId}` : undefined}
                                            aria-haspopup="menu"
                                            aria-expanded={actionsAnchorEl ? 'true' : undefined}
                                            sx={{
                                                p: '2px',
                                                borderRadius: '8px',
                                                backgroundColor: 'rgba(0,0,0,0.06)',
                                                '&:hover': { backgroundColor: 'rgba(0,0,0,0.12)' },
                                            }}
                                        >
                                            <SettingsIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                </Stack>
                            </Box>

                            {ev.locationLabel && (
                                <Typography
                                    variant="body2"
                                    component="a"
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.locationLabel)}`}
                                    onClick={(e) => e.stopPropagation()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    noWrap
                                    sx={{
                                        minWidth: 0,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        textDecoration: 'none',
                                        color: 'primary.main',
                                        pt: '0.25',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                >
                                    📍 {ev.locationLabel}
                                </Typography>
                            )}

                            {showEventNote && ev.note && (
                                <MarkdownBody>{ev.note}</MarkdownBody>
                            )}
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                gap: 1,
                                mt: 'auto',
                                pt: 0.75,
                                minWidth: 0,
                            }}
                        >
                            <Box sx={{ flex: 1, borderRadius: 1, px: 0, py: 0.5, minWidth: 0 }}>
                                <Typography
                                    data-small-text
                                    noWrap
                                    title={formattedEventDate}
                                    onClick={openDateInfo}
                                    sx={{
                                        color: 'text.primary',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        ...eventDateTextSx,
                                        '&:hover': { color: 'primary.main' },
                                    }}
                                >
                                    {formattedEventDate}
                                </Typography>
                            </Box>

                            {shouldShowNotify && (
                                <Box sx={{ flex: 1, borderRadius: 1, px: 1, py: 0.5, minWidth: 0 }}>
                                    <Typography
                                        data-small-text
                                        noWrap
                                        title={formatDateTime(ev.notifyDateTime)}
                                        sx={{
                                            color: 'text.secondary',
                                            ...eventDateTextSx,
                                        }}
                                    >
                                        🔔 {formatDateTime(ev.notifyDateTime)}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </>
            )}
            {eventDate && daysRemaining !== null && daysRemaining !== 0 && (
                <Box
                    data-small-text
                    sx={{
                        position: compact ? 'static' : 'absolute',
                        bottom: compact ? undefined : 0,
                        right: compact ? undefined : 0,
                        flexShrink: 0,
                        p: compact ? 0 : '0px 4px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(0,0,0,0.06)',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        minWidth: '32px',
                    }}
                >
                    {daysRemaining}
                </Box>
            )}
            {ev.markedForDeletion ? (
                <DeleteOutlinedIcon
                    aria-hidden
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: -2,
                        fontSize: 11,
                        color: 'text.disabled',
                        pointerEvents: 'none',
                        lineHeight: 1,
                        zIndex: 1,
                    }}
                />
            ) : null}
            <EventDateInfoDialog
                open={dateInfoOpen}
                event={ev}
                onClose={closeDateInfo}
            />
            {actionsMenu}
        </Box>
    );
}
