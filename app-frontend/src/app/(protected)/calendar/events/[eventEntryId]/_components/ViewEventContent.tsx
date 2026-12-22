'use client';

import { translate as tr } from '@/i18n/translate';
import type { MouseEvent } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Divider,
    Stack,
    Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import LoadingSpinner from '@/components/LoadingSpinner';
import MarkdownBody from '@/components/MarkdownBody';
import { EventFormPageHeader } from '@/app/(protected)/calendar/_components/EventFormPageHeader';
import { formatDateTime } from '@/lib/ui/formatDateTime';
import type { useViewCalendarEventPage } from '../_hooks/useViewCalendarEventPage';

type Vm = ReturnType<typeof useViewCalendarEventPage>;

export default function ViewEventContent(vm: Vm) {
    const {
        uiError,
        clearError,
        loading,
        event,
        seriesTitle,
        members,
        onBack,
        onEdit,
        onOpenSeries,
    } = vm;

    if (loading && !event) {
        return <LoadingSpinner sx={{ py: 4 }} />;
    }

    if (!event) {
        return (
            <Alert severity="info">

                {tr("Event not found (it may have been deleted).")}
            </Alert>
        );
    }

    const participantUsernames = event.participantUsernames ?? [];
    const note = event.note?.trim() ?? '';
    const showPills = members.length > 0;

    const isInteractiveTarget = (target: EventTarget | null) =>
        target instanceof Element &&
        Boolean(target.closest('button, a, input, textarea, [role="button"], [role="menuitem"]'));

    const handleShiftEditMouseDown = (e: MouseEvent) => {
        if (e.shiftKey) e.preventDefault();
    };

    const handleShiftEditClick = (e: MouseEvent) => {
        if (!e.shiftKey) return;
        if (isInteractiveTarget(e.target)) return;
        e.preventDefault();
        onEdit();
    };

    return (
        <Box
            onMouseDown={handleShiftEditMouseDown}
            onClick={handleShiftEditClick}
            sx={{
                px: '2px',
                display: 'flex',
                flexDirection: 'column',
                flex: { xs: 1, md: 'none' },
                minHeight: { xs: 0, md: 'auto' },
                height: { xs: '100%', md: 'auto' },
                pb: { xs: 'env(safe-area-inset-bottom)', md: 0 },
            }}
        >
            {uiError && (
                <Alert severity={uiError.severity} sx={{ mb: 1, flexShrink: 0 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}

            <EventFormPageHeader
                heading={event.eventTitle || tr("Calendar Event")}
                submitLabel={tr("Edit")}
                submittingLabel={tr("Edit")}
                submitting={false}
                canSubmit
                primaryButtonType="button"
                onPrimaryClick={onEdit}
                primaryIcon={<EditIcon fontSize="small" />}
                secondaryLabel={tr("Back")}
                onSecondaryClick={onBack}
                secondaryIcon={<ArrowBackIcon fontSize="small" />}
                sx={{ mb: 1.5, flexShrink: 0 }}
                actionsStart={
                    event.eventSeriesId ? (
                        <Chip
                            size="small"
                            icon={<FolderOutlinedIcon />}
                            label={seriesTitle ?? tr("Series")}
                            variant="outlined"
                            onClick={onOpenSeries}
                            sx={{
                                height: 40,
                                maxWidth: { xs: 140, sm: 220 },
                                borderRadius: '8px',
                                '& .MuiChip-label': {
                                    px: 1,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                },
                                '& .MuiChip-icon': { ml: 0.75 },
                            }}
                        />
                    ) : undefined
                }
            />

            <Divider sx={{ flexShrink: 0 }} />

            <Box
                sx={{
                    flex: { xs: 1, md: 'none' },
                    minHeight: { xs: 0, md: 'auto' },
                    overflow: { xs: 'auto', md: 'visible' },
                }}
            >
                {note ? <MarkdownBody>{note}</MarkdownBody> : null}
            </Box>

            {note ? <Divider sx={{ flexShrink: 0 }} /> : null}

            {event.locationLabel ? (
                <Box sx={{ flexShrink: 0, py: 1 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>

                        {tr("Location")}
                    </Typography>
                    <Typography
                        variant="body2"
                        component="a"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.locationLabel)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                            display: 'block',
                            textDecoration: 'none',
                            color: 'primary.main',
                            '&:hover': { textDecoration: 'underline' },
                        }}
                    >
                        📍 {event.locationLabel}
                    </Typography>
                </Box>
            ) : null}

            <Stack
                direction="row"
                spacing={1.5}
                sx={{ flexWrap: 'wrap', flexShrink: 0, py: 1 }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>

                        {tr("Event")}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatDateTime(event.eventDateTime, { showDayOfWeek: true })}
                        {event.endDateTime
                            ? ` – ${formatDateTime(event.endDateTime, { showDayOfWeek: true })}`
                            : ''}
                    </Typography>
                </Box>
                {event.notifyDateTime ? (
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>

                            {tr("Notification")}
                        </Typography>
                        <Typography variant="body2">
                            🔔 {formatDateTime(event.notifyDateTime, { showDayOfWeek: true })}
                        </Typography>
                    </Box>
                ) : null}
            </Stack>

            {event.markedForDeletion ? (
                <Typography
                    variant="caption"
                    sx={{ color: 'warning.main', flexShrink: 0, pb: 1 }}
                >

                    {tr("Marked for auto-deletion after start time")}
                </Typography>
            ) : null}

            {showPills ? (
                <>
                    <Divider sx={{ flexShrink: 0 }} />
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            width: '100%',
                            flexShrink: 0,
                            pt: 1,
                        }}
                    >
                        <Button
                            size="small"
                            variant={participantUsernames.length === 0 ? 'contained' : 'outlined'}
                            disableRipple
                            sx={{ textTransform: 'none', flex: 1, minWidth: 0, cursor: 'default' }}
                            startIcon={
                                <Box
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        bgcolor: '#999',
                                        borderRadius: '2px',
                                    }}
                                />
                            }
                        >

                            {tr("Common")}
                        </Button>
                        {members.map((m) => {
                            const selected = participantUsernames.includes(m.username);
                            return (
                                <Button
                                    key={m.username}
                                    size="small"
                                    variant={selected ? 'contained' : 'outlined'}
                                    disableRipple
                                    sx={{ textTransform: 'none', flex: 1, minWidth: 0, cursor: 'default' }}
                                    startIcon={
                                        <Box
                                            sx={{
                                                width: 10,
                                                height: 10,
                                                bgcolor: m.primaryColorHex ?? 'transparent',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                borderRadius: '2px',
                                            }}
                                        />
                                    }
                                >
                                    {m.displayName ?? m.username}
                                </Button>
                            );
                        })}
                    </Stack>
                </>
            ) : null}
        </Box>
    );
}
