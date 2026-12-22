'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { useParams } from 'next/navigation';

import type { EventEntryId, EventSeriesId } from '../../../_types/calendar-types';
import { useMoveEventSeriesPage } from '../../../_hooks/useMoveEventSeriesPage';
import FolderIcon from '@mui/icons-material/Folder';

import { formatDateTime } from '@/lib/ui/formatDateTime';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function MoveEventSeriesPage() {
    const params = useParams<{ eventEntryId: string }>();
    const eventEntryId = params.eventEntryId as EventEntryId;

    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,

        event,
        series, // list of series/folders
        currentSeriesId,

        loading,
        moving,
        error,

        handleMoveToSeries,
        handleCancel,
    } = useMoveEventSeriesPage(eventEntryId);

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

    if (!event) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Event not found")}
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

                            {tr("Back to calendar")}
                        </Button>
                    </Box>
                </Paper>
            </Box>
        );
    }

    const currentSeries = series.find((s) => s.eventSeriesId === currentSeriesId) ?? null;

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, width: '100%' }}>
            <Paper sx={{ p: { xs: 2, md: 2 }, maxWidth: 720, width: '100%' }} elevation={3}>
                <Stack spacing={3}>
                    {/* Header */}
                    <Box>
                        <Typography variant="body1" gutterBottom>

                            {tr("Move event to another folder")}
                        </Typography>
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>

                            {tr("Choose a new folder (series) for this event. It will be removed from its current folder and placed in the one you select.")}
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity={error.severity ?? 'error'}>
                            {error.message || tr("Something went wrong while moving the event.")}
                        </Alert>
                    )}

                    {/* Main content: event preview + series selection */}
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{
                        alignItems: "flex-start"
                    }}>
                        {/* Left: Event summary */}
                        <Paper variant="outlined" sx={{ flex: 1, p: 2, minWidth: 0, width: '100%' }}>
                            <Typography variant="subtitle2" sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Event")}
                            </Typography>

                            <Typography variant="body1" sx={{ mt: 0.5 }} gutterBottom>
                                {event.eventTitle}
                            </Typography>

                            <Stack spacing={0.5} sx={{ mt: 1 }}>
                                <Typography variant="body2" sx={{
                                    color: "text.secondary"
                                }}>
                                    📅 {formatDateTime(event.eventDateTime, { showDayOfWeek: true })}
                                </Typography>

                                <Typography variant="body2" sx={{
                                    color: "text.secondary"
                                }}>
                                    🔔 {event.notifyDateTime ? formatDateTime(event.notifyDateTime) : '—'}
                                </Typography>

                                {event.locationLabel && (
                                    <Typography variant="body2" sx={{
                                        color: "text.secondary"
                                    }}>
                                        📍 {event.locationLabel}
                                    </Typography>
                                )}
                            </Stack>

                            {event.note && (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: "text.secondary",
                                        mt: 2
                                    }}>
                                    {event.note}
                                </Typography>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="subtitle2" sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Current folder")}
                            </Typography>

                            {currentSeries ? (
                                <Chip size="small" label={currentSeries.seriesTitle} sx={{ mt: 1 }} />
                            ) : (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: "text.secondary",
                                        mt: 1
                                    }}>

                                    {tr("This event is not currently assigned to a folder.")}
                                </Typography>
                            )}
                        </Paper>

                        {/* Right: Series list */}
                        <Box sx={{ flex: 1.2, minWidth: 0 }}>
                            <Typography variant="subtitle2" gutterBottom sx={{
                                color: "text.secondary"
                            }}>

                                {tr("Choose a new folder")}
                            </Typography>

                            {series.length === 0 ? (
                                <Typography variant="body2" sx={{
                                    color: "text.secondary"
                                }}>

                                    {tr("You don&apos;t have any folders yet.")}
                                </Typography>
                            ) : (
                                <Paper variant="outlined" sx={{ maxHeight: 360, overflowY: 'auto' }}>
                                    <List dense disablePadding>
                                        {series.map((s, index) => {
                                            const isCurrent = s.eventSeriesId === currentSeriesId;

                                            return (
                                                <ListItem key={s.eventSeriesId} disablePadding divider={index < series.length - 1}>
                                                    <ListItemButton
                                                        disabled={moving || isCurrent}
                                                        onClick={() => handleMoveToSeries(s.eventSeriesId as EventSeriesId)}
                                                        sx={(theme) => ({
                                                            alignItems: 'flex-start',
                                                            bgcolor: isCurrent ? theme.palette.action.selected : 'inherit',
                                                            borderLeft: isCurrent
                                                                ? `4px solid ${theme.palette.primary.main}`
                                                                : '4px solid transparent',
                                                            '&:hover': {
                                                                bgcolor: isCurrent ? theme.palette.action.selected : theme.palette.action.hover,
                                                            },
                                                            transition: 'background-color 0.15s ease, border-color 0.15s ease',
                                                        })}
                                                    >
                                                        <Box
                                                            sx={(theme) => ({
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                mr: 1.5,
                                                                mt: 0.3,
                                                                color: isCurrent ? theme.palette.primary.main : theme.palette.text.secondary,
                                                            })}
                                                        >
                                                            <FolderIcon fontSize="small" />
                                                        </Box>

                                                        <ListItemText
                                                            primary={
                                                                <Typography variant="body2" sx={{ fontWeight: isCurrent ? 600 : 400 }}>
                                                                    {s.seriesTitle}
                                                                </Typography>
                                                            }
                                                            secondary={
                                                                isCurrent ? (
                                                                    <Typography variant="caption" color="primary">

                                                                        {tr("Current folder")}
                                                                    </Typography>
                                                                ) : undefined
                                                            }
                                                        />
                                                    </ListItemButton>
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                </Paper>
                            )}
                        </Box>
                    </Stack>

                    {/* Footer actions */}
                    <Stack direction="row" spacing={2} sx={{
                        justifyContent: "flex-end"
                    }}>
                        <Button variant="outlined" onClick={handleCancel} disabled={moving}>

                            {tr("Cancel")}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
