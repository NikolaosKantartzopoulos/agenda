'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Stack, useMediaQuery, useTheme } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import { useTeamMemberColorForUser } from '@/hooks/useTeamMemberColorForUser';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { deleteEventEntry, updateEvent } from '@/app/(protected)/calendar/_api/calendar-client';
import { EventCard } from '@/app/(protected)/calendar/_components/EventCard';
import type { EventEntryDto, EventEntryId, TeamId } from '@/app/(protected)/calendar/_types/calendar-types';
import { compareEventEntriesForCalendarList } from '@/app/(protected)/calendar/_helpers/compareCalendarEvents';
import { invalidateCalendarCache } from '@/app/(protected)/calendar/_helpers/invalidateCalendarCache';
import { useHomeDashboardContext } from '@/app/(protected)/home/_context/home-dashboard-context';
import { useCalendarEventViewMode } from '@/app/(protected)/calendar/_hooks/useCalendarEventViewMode';

function mergeByEventId(eventsToday: EventEntryDto[], notifyToday: EventEntryDto[]): EventEntryDto[] {
    const byId = new Map<string, EventEntryDto>();
    for (const ev of eventsToday) {
        byId.set(ev.eventEntryId, ev);
    }
    for (const ev of notifyToday) {
        byId.set(ev.eventEntryId, ev);
    }
    return [...byId.values()];
}

function desktopAgendaColumns(count: number): string {
    if (count <= 1) return '1fr';
    if (count === 2) return '1fr 1fr';
    return 'repeat(3, 1fr)';
}

export default function HomeTodayAgenda() {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();
    const colorForUser = useTeamMemberColorForUser();
    const { data, isLoading, error } = useHomeDashboardContext();
    const [viewMode] = useCalendarEventViewMode();
    const compact = viewMode === 'compact';
    const titleFontSizeScale = (compact ? 13 : 14) / 14;

    const sortedRows = React.useMemo(() => {
        const merged = mergeByEventId(data?.eventsToday ?? [], data?.notifyToday ?? []);
        return merged.sort((a, b) =>
            compareEventEntriesForCalendarList(a, b, 'event', 'future')
        );
    }, [data?.eventsToday, data?.notifyToday]);

    const deleteMutation = useMutation({
        mutationFn: async (eventId: string) => {
            await deleteEventEntry(activeTeamId as TeamId, eventId);
        },
        onSuccess: () => {
            void invalidateCalendarCache(queryClient, activeTeamId);
        },
    });

    const onViewClick = (eventId: string) => {
        router.push(`/calendar/events/${encodeURIComponent(eventId)}`);
    };

    const onEditClick = (eventId: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        router.push(`/calendar/events/${encodeURIComponent(eventId)}/edit`);
    };

    const [pendingDeleteEvent, setPendingDeleteEvent] = React.useState<{
        id: string;
        title?: string | null;
    } | null>(null);

    const onDeleteClick = (
        eventId: string,
        title: string | null | undefined,
        e: React.MouseEvent
    ) => {
        e.stopPropagation();
        if (!activeTeamId) return;
        setPendingDeleteEvent({ id: eventId, title });
    };

    const cancelDeleteEvent = () => {
        if (!deleteMutation.isPending) setPendingDeleteEvent(null);
    };

    const confirmDeleteEvent = () => {
        if (!pendingDeleteEvent) return;
        deleteMutation.mutate(pendingDeleteEvent.id, {
            onSettled: () => setPendingDeleteEvent(null),
        });
    };

    const handleTransferEvent = (eventId: string) => {
        router.push(`/calendar/events/${encodeURIComponent(eventId)}/move-series`);
    };

    const onToggleMarkedForDeletion = async (eventId: string, markedForDeletion: boolean) => {
        if (!activeTeamId) return;
        try {
            await updateEvent(activeTeamId as TeamId, eventId as EventEntryId, { markedForDeletion });
            await invalidateCalendarCache(queryClient, activeTeamId);
        } catch {
            // Home agenda has no calendar error banner; cache refresh on success is enough.
        }
    };

    if (!activeTeamId) return null;

    if (isLoading) return null;

    const hasRows = sortedRows.length > 0;

    if (!error && !hasRows) return null;

    const now = new Date();

    return (
        <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
            {(error || deleteMutation.isError) && (
                <Alert severity="error" sx={{ mt: 1 }}>
                    {error?.message ?? deleteMutation.error?.message ?? tr("An error occurred")}
                </Alert>
            )}

            {hasRows && (
                isDesktop ? (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: desktopAgendaColumns(sortedRows.length),
                            gap: 0.5,
                            minWidth: 0,
                            '& > *': { minWidth: 0 },
                        }}
                    >
                        {sortedRows.map((ev) => (
                            <EventCard
                                key={ev.eventEntryId}
                                ev={ev}
                                now={now}
                                compact={compact}
                                titleFontSizeScale={titleFontSizeScale}
                                onViewClick={onViewClick}
                                onEditClick={onEditClick}
                                onDeleteClick={onDeleteClick}
                                onToggleMarkedForDeletion={onToggleMarkedForDeletion}
                                onTransferClick={(eventId, _currentSeriesId, e) => {
                                    e.stopPropagation();
                                    handleTransferEvent(eventId);
                                }}
                                colorForUser={colorForUser}
                            />
                        ))}
                    </Box>
                ) : (
                    <Stack
                        spacing={0.5}
                        sx={{
                            minHeight: 0,
                            minWidth: 0,
                            maxWidth: '100%',
                            maxHeight: (t) =>
                                `calc(2.5 * ${t.spacing(10)} + 2 * ${t.spacing(0.5)})`,
                            overflowY: 'auto',
                            overflowX: 'hidden',
                            WebkitOverflowScrolling: 'touch',

                            '& > *': { flexShrink: 0, minWidth: 0, maxWidth: '100%' },

                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            '&::-webkit-scrollbar': { display: 'none' },
                        }}
                    >
                        {sortedRows.map((ev) => (
                            <EventCard
                                key={ev.eventEntryId}
                                ev={ev}
                                now={now}
                                compact={compact}
                                titleFontSizeScale={titleFontSizeScale}
                                onViewClick={onViewClick}
                                onEditClick={onEditClick}
                                onDeleteClick={onDeleteClick}
                                onToggleMarkedForDeletion={onToggleMarkedForDeletion}
                                onTransferClick={(eventId, _currentSeriesId, e) => {
                                    e.stopPropagation();
                                    handleTransferEvent(eventId);
                                }}
                                colorForUser={colorForUser}
                            />
                        ))}
                    </Stack>
                )
            )}

            <ConfirmDialog
                open={!!pendingDeleteEvent}
                title={tr("Delete event?")}
                body={
                    pendingDeleteEvent?.title
                        ? tr("Delete \"{0}\"? This cannot be undone.", [pendingDeleteEvent.title])
                        : tr("This cannot be undone.")
                }
                loading={deleteMutation.isPending}
                onCancel={cancelDeleteEvent}
                onConfirm={confirmDeleteEvent}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
