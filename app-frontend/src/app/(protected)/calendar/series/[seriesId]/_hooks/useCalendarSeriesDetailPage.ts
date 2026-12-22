'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import {
    deleteEventEntry,
    deleteEventSeries,
    getCalendarEventsByEventTime,
    getCalendarSeries,
    updateEvent,
    updateEventSeries,
} from '../../../_api/calendar-client';
import type { EventEntryDto, EventEntryId, EventSeriesDto, TeamId } from '../../../_types/calendar-types';
import { invalidateCalendarCache } from '../../../_helpers/invalidateCalendarCache';
import { filterEventsByPastFilter } from '../../../_helpers/calendarListHelpers';
import type { PastFilter } from '../../../_components/PastEntriesFilter';
import type { ParticipantFilter } from '../../../_components/ParticipantFilterBar';
import { normalizeGreek } from '@/lib/ui/utilities';
import { PREF_KEYS, teamParticipantFilterKey } from '@/lib/prefs/keys';
import {
    useStoredEnumPreference,
    useStoredStringPreference,
} from '@/lib/prefs/useStoredPreference';

const PAST_FILTERS = ['future', 'All', 'past'] as const;

export function useCalendarSeriesDetailPage(seriesId: string) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();
    const { colorForUser } = useTeamUserColors();

    const [series, setSeries] = React.useState<EventSeriesDto | null>(null);
    const [events, setEvents] = React.useState<EventEntryDto[]>([]);
    const [includes, setIncludes] = React.useState('');
    const [loading, setLoading] = React.useState(false);
    const [refreshTick, setRefreshTick] = React.useState(0);

    const [pastFilter, setPastFilter] = useStoredEnumPreference<PastFilter>(
        PREF_KEYS.calendarSeriesDetailPastFilter,
        'All',
        PAST_FILTERS,
    );
    const participantKey = activeTeamId
        ? teamParticipantFilterKey(PREF_KEYS.calendarSeriesDetailParticipantFilter, activeTeamId)
        : null;
    const [participantFilterRaw, setParticipantFilterRaw] = useStoredStringPreference(
        participantKey,
        'All',
    );
    const participantFilter = participantFilterRaw as ParticipantFilter;
    const setParticipantFilter = React.useCallback(
        (value: ParticipantFilter) => setParticipantFilterRaw(value),
        [setParticipantFilterRaw],
    );

    const loadData = React.useCallback(async (signal: AbortSignal) => {
        if (!activeTeamId) return;

        setLoading(true);
        clearError();

        try {
            const teamId = activeTeamId as TeamId;

            const pastEntriesParam =
                pastFilter === 'future'
                    ? 'false'
                    : pastFilter === "All"
                        ? 'true'
                        : 'only';

            const userIdParam =
                participantFilter === "All" ? undefined : participantFilter;

            const [allSeries, allEvents] = await Promise.all([
                getCalendarSeries(teamId, {
                    pastEntries: pastEntriesParam,
                    includes: undefined,
                    signal,
                }),
                getCalendarEventsByEventTime(teamId, {
                    pastEntries: pastEntriesParam,
                    userId: userIdParam,
                    includes: undefined,
                    signal,
                }),
            ]);

            const foundSeries =
                (allSeries ?? []).find((s) => s.eventSeriesId === seriesId) ?? null;
            setSeries(foundSeries);

            const filteredEvents = (allEvents ?? [])
                .filter((e) => e.eventSeriesId === seriesId)
                .sort((a, b) => {
                    const da = new Date(a.eventDateTime ?? '').getTime();
                    const db = new Date(b.eventDateTime ?? '').getTime();
                    return da - db;
                });

            if (signal.aborted) return;

            setSeries(foundSeries);
            setEvents(filteredEvents);
        } catch (e: any) {
            if (e?.name === 'AbortError') return;
            handleError(e);
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [activeTeamId, seriesId, pastFilter, participantFilter, clearError, handleError]);

    React.useEffect(() => {
        if (!activeTeamId) return;

        const controller = new AbortController();
        void loadData(controller.signal);

        return () => controller.abort();
    }, [activeTeamId, loadData, refreshTick]);

    const onBackIconClick = () => {
        router.push('/calendar');
    };

    const onBackLinkClick = () => {
        router.push('/calendar');
    };

    const onRefreshClick = () => {
        setRefreshTick((x) => x + 1);
    };

    const onAddEventClick = () => {
        if (!seriesId) {
            router.push('/calendar/create');
            return;
        }
        router.push(`/calendar/create?seriesId=${encodeURIComponent(seriesId)}`);
    };

    const onViewEvent = (eventId: string) => {
        router.push(`/calendar/events/${encodeURIComponent(eventId)}`);
    };

    const onEditEvent = (eventId: string) => {
        router.push(`/calendar/events/${encodeURIComponent(eventId)}/edit`);
    };

    const [pendingDeleteEvent, setPendingDeleteEvent] = React.useState<{
        id: string;
        title?: string | null;
    } | null>(null);
    const [pendingDeleteSeries, setPendingDeleteSeries] = React.useState(false);
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const onDeleteEvent = (eventId: string, title: string | null | undefined) => {
        setPendingDeleteEvent({ id: eventId, title });
    };

    const onToggleMarkedForDeletion = async (eventId: string, markedForDeletion: boolean) => {
        if (!activeTeamId) return;
        clearError();
        try {
            const updated = await updateEvent(
                activeTeamId as TeamId,
                eventId as EventEntryId,
                { markedForDeletion }
            );
            setEvents((prev) =>
                prev.map((e) => (e.eventEntryId === eventId ? { ...e, ...updated } : e))
            );
            await invalidateCalendarCache(queryClient);
        } catch (e: any) {
            handleError(e);
        }
    };

    const cancelDeleteEvent = () => {
        if (!deleteLoading) setPendingDeleteEvent(null);
    };

    const confirmDeleteEvent = async () => {
        if (!activeTeamId || !pendingDeleteEvent) return;
        setDeleteLoading(true);
        clearError();
        try {
            const teamId = activeTeamId as TeamId;
            await deleteEventEntry(teamId, pendingDeleteEvent.id);
            setEvents((prev) => prev.filter((e) => e.eventEntryId !== pendingDeleteEvent.id));
            await invalidateCalendarCache(queryClient);
            setPendingDeleteEvent(null);
        } catch (e: any) {
            handleError(e);
        } finally {
            setDeleteLoading(false);
        }
    };

    const onDeleteSeriesClick = () => {
        if (!series) return;
        setPendingDeleteSeries(true);
    };

    const cancelDeleteSeries = () => {
        if (!deleteLoading) setPendingDeleteSeries(false);
    };

    const confirmDeleteSeries = async () => {
        if (!activeTeamId || !series) return;
        setDeleteLoading(true);
        clearError();
        try {
            const teamId = activeTeamId as TeamId;
            await deleteEventSeries(teamId, series.eventSeriesId);
            await invalidateCalendarCache(queryClient);
            setPendingDeleteSeries(false);
            router.push('/calendar');
        } catch (e: any) {
            handleError(e);
        } finally {
            setDeleteLoading(false);
        }
    };

    const [renameOpen, setRenameOpen] = React.useState(false);
    const [renameDraft, setRenameDraft] = React.useState('');
    const [renameSubmitting, setRenameSubmitting] = React.useState(false);

    const onEditSeriesTitleClick = () => {
        if (!series) return;
        setRenameDraft(series.seriesTitle ?? '');
        setRenameOpen(true);
    };

    const closeRenameDialog = () => {
        if (renameSubmitting) return;
        setRenameOpen(false);
    };

    const submitRenameSeries = async () => {
        if (!activeTeamId || !series) return;
        const current = series.seriesTitle ?? '';
        const trimmed = renameDraft.trim();
        if (!trimmed || trimmed === current) {
            setRenameOpen(false);
            return;
        }

        setRenameSubmitting(true);
        clearError();
        try {
            const teamId = activeTeamId as TeamId;
            const updated = await updateEventSeries(teamId, series.eventSeriesId, {
                seriesTitle: trimmed,
            });
            setSeries(updated);
            await invalidateCalendarCache(queryClient);
            setRenameOpen(false);
        } catch (e: any) {
            handleError(e);
        } finally {
            setRenameSubmitting(false);
        }
    };

    const handleTransferEvent = (eventId: string) => {
        router.push(`/calendar/events/${eventId}/move-series`);
    };

    const title = series?.seriesTitle ?? tr("Event Series");
    const now = new Date();

    const pastFilteredEvents = React.useMemo(
        () => filterEventsByPastFilter(events, pastFilter, now),
        [events, pastFilter, now],
    );

    const filteredEvents = React.useMemo(() => {
        const normalizedSearch = normalizeGreek(includes.trim());
        if (!normalizedSearch) return pastFilteredEvents;

        return pastFilteredEvents.filter((ev) => {
            const haystack = normalizeGreek(ev.eventTitle ?? '');
            return haystack.includes(normalizedSearch);
        });
    }, [pastFilteredEvents, includes]);

    return {
        activeTeamId,
        uiError,
        clearError,
        series,
        events: filteredEvents,
        totalEventCount: events.length,
        pastFilteredCount: pastFilteredEvents.length,
        includes,
        setIncludes,
        loading,
        pastFilter,
        setPastFilter,
        participantFilter,
        setParticipantFilter,
        colorForUser,
        title,
        now,
        renameOpen,
        renameDraft,
        setRenameDraft,
        renameSubmitting,
        onBackIconClick,
        onBackLinkClick,
        onRefreshClick,
        onAddEventClick,
        onViewEvent,
        onEditEvent,
        onDeleteEvent,
        onToggleMarkedForDeletion,
        onDeleteSeriesClick,
        pendingDeleteEvent,
        cancelDeleteEvent,
        confirmDeleteEvent,
        pendingDeleteSeries,
        cancelDeleteSeries,
        confirmDeleteSeries,
        deleteLoading,
        onEditSeriesTitleClick,
        closeRenameDialog,
        submitRenameSeries,
        handleTransferEvent,
    };
}
