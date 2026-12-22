'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, IconButton, Typography, Stack } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';

import type { EventEntryDto } from '../_types/calendar-types';
import { formatDateTime } from '@/lib/ui/formatDateTime';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import { EventDateInfoDialog } from './EventDateInfoDialog';

// Light seasonal background based on month
function getSeasonBg(value: string | null | undefined): string | undefined {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return undefined;

    const month = date.getMonth(); // 0-11

    if (month === 11 || month === 0 || month === 1) {
        return 'rgba(33, 150, 243, 0.05)'; // winter: light blue
    }
    if (month >= 2 && month <= 4) {
        return 'rgba(76, 175, 80, 0.05)'; // spring: light green
    }
    if (month >= 5 && month <= 7) {
        return 'rgba(255, 193, 7, 0.08)'; // summer: light yellow
    }
    return 'rgba(255, 152, 0, 0.06)';      // autumn: light orange
}

type Props = {
    ev: EventEntryDto;
    now: Date;
    /**
     * If provided, clicking the card (except on links/buttons) will call this with ev.eventSeriesId.
     * If omitted, the card is not navigable.
     */
    onSeriesClick?: (seriesId: string | null | undefined) => void;
    /** Called when the edit icon is pressed */
    onEditClick?: (eventId: string, event2: React.MouseEvent) => void;
    /** If provided, a delete icon is shown and calls this when pressed */
    onDeleteClick?: (eventId: string, title?: string | null) => void;
    /**
     * Optional usernames tied to this event. Used only for the left color stripe.
     * If omitted or empty, the stripe is transparent.
     */
    participantUsernames?: string[] | null | undefined;
};

export function CalendarEventCard({
                                      ev,
                                      now,
                                      onSeriesClick,
                                      onEditClick,
                                      onDeleteClick,
                                      participantUsernames,
                                  }: Props) {
    const [dateInfoOpen, setDateInfoOpen] = React.useState(false);
    const ignoreCardClick = React.useRef(false);
    const eventDate = ev.eventDateTime ? new Date(ev.eventDateTime) : null;
    const isPast = eventDate ? eventDate < now : false;
    const seasonBg = getSeasonBg(ev.eventDateTime);
    const { colorForUser } = useTeamUserColors();

    const closeDateInfo = () => {
        ignoreCardClick.current = true;
        setDateInfoOpen(false);
        setTimeout(() => {
            ignoreCardClick.current = false;
        }, 0);
    };

    const handleCardClick = () => {
        if (dateInfoOpen || ignoreCardClick.current) return;
        if (!onSeriesClick || !ev.eventSeriesId) return;
        onSeriesClick(ev.eventSeriesId);
    };

    const openDateInfo = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDateInfoOpen(true);
    };

    // Stripe colors logic
    const usernames = participantUsernames ?? [];
    const stripeSegments: string[] = React.useMemo(() => {
        if (!usernames.length) return [];

        // 1 user → full line one color
        if (usernames.length === 1) {
            return [colorForUser(usernames[0])];
        }
        // 2 users → top/bottom halves
        if (usernames.length === 2) {
            return [colorForUser(usernames[0]), colorForUser(usernames[1])];
        }
        // 3+ users → at most 3 segments, first 3 unique-ish users
        const uniq = Array.from(new Set(usernames)).slice(0, 3);
        return uniq.map((u) => colorForUser(u));
    }, [usernames, colorForUser]);

    return (
        <Box
            onClick={handleCardClick}
            sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'row',
                gap: 1.5,
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                p: 1.5,
                opacity: isPast ? 0.6 : 1,
                cursor: onSeriesClick ? 'pointer' : 'default',
                bgcolor: seasonBg,
                '&:hover': {
                    bgcolor: onSeriesClick ? 'action.hover' : seasonBg,
                },
            }}
        >
            {/* Left vertical stripe */}
            <Box
                sx={{
                    width: 12,
                    borderRadius: 999,
                    overflow: 'hidden',
                    alignSelf: 'stretch',
                    flexShrink: 0,
                    bgcolor: stripeSegments.length === 0 ? 'transparent' : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {stripeSegments.map((c, idx) => (
                    <Box
                        key={`${c}-${idx}`}
                        sx={{
                            flex: 1,
                            bgcolor: c,
                        }}
                    />
                ))}
            </Box>
            {/* Main content */}
            <Box
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                            }}>
                            {ev.eventTitle}
                        </Typography>
                        {ev.locationLabel && (
                            <Typography
                                variant="body2"
                                component="a"
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    ev.locationLabel,
                                )}`}
                                onClick={(e) => {
                                    // don’t trigger the card’s onClick (series navigation)
                                    e.stopPropagation();
                                }}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{
                                    whiteSpace: 'nowrap',
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    textDecoration: 'none',
                                    color: 'primary.main',
                                    '&:hover': {
                                        textDecoration: 'underline',
                                    },
                                }}
                            >
                                📍 {ev.locationLabel}
                            </Typography>
                        )}
                    </Box>

                    <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{
                            alignItems: "flex-start",
                            flexShrink: 0
                        }}>
                        <Typography
                            variant="body2"
                            onClick={openDateInfo}
                            sx={{
                                color: "text.secondary",
                                mt: 0.5,
                                cursor: 'pointer',
                                '&:hover': { color: 'primary.main' },
                            }}>
                            {formatDateTime(ev.eventDateTime, { showDayOfWeek: true })}
                        </Typography>

                        {onEditClick && (
                            <IconButton
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEditClick(ev.eventEntryId, e);
                                }}
                                aria-label={tr("Edit event")}
                            >
                                <EditIcon fontSize="small" />
                            </IconButton>
                        )}

                        {onDeleteClick && (
                            <IconButton
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteClick(ev.eventEntryId, ev.eventTitle);
                                }}
                                aria-label={tr("Delete event")}
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        )}
                    </Stack>
                </Box>

                {ev.note && (
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>
                        {ev.note}
                    </Typography>
                )}

                {ev.notifyDateTime && (
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Notifies at:")} {formatDateTime(ev.notifyDateTime)}
                    </Typography>
                )}
            </Box>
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
        </Box>
    );
}
