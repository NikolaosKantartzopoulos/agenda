'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import { deleteEventEntry, getCalendarEventsByEventTime, getCalendarSeries, updateEvent } from '../_api/calendar-client';
import type { EventEntryId, EventSeriesDto, TeamId } from '../_types/calendar-types';
import { normalizeGreek } from '@/lib/ui/utilities';
import type { ParticipantFilter } from '../_components/ParticipantFilterBar';
import { compareEventEntriesForCalendarList } from '../_helpers/compareCalendarEvents';
import {
    bucketCalendarEvents,
    type CalendarEventBuckets,
    type PastFilter,
} from '../_helpers/calendarListHelpers';
import { invalidateCalendarCache } from '../_helpers/invalidateCalendarCache';
import { PREF_KEYS, teamParticipantFilterKey } from '@/lib/prefs/keys';
import {
    useStoredEnumPreference,
    useStoredStringPreference,
} from '@/lib/prefs/useStoredPreference';

export type SortMode = 'event' | 'notify';

const SORT_MODES = ['event', 'notify'] as const;
const PAST_FILTERS = ['future', 'All', 'past'] as const;

export function useCalendarPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();

    const [includes, setIncludes] = React.useState('');
    const [pastFilter, setPastFilter] = useStoredEnumPreference<PastFilter>(
        PREF_KEYS.calendarListPastFilter,
        'future',
        PAST_FILTERS,
    );
    const participantKey = activeTeamId
        ? teamParticipantFilterKey(PREF_KEYS.calendarListParticipantFilter, activeTeamId)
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
    const [sortMode, setSortMode] = useStoredEnumPreference<SortMode>(
        PREF_KEYS.calendarListSortMode,
        'event',
        SORT_MODES,
    );

    const [folderPickerOpen, setFolderPickerOpen] = React.useState(false);
    const [folders, setFolders] = React.useState<EventSeriesDto[]>([]);
    const [foldersLoading, setFoldersLoading] = React.useState(false);

    const { colorForUser } = useTeamUserColors();

    const isNotifyMode = sortMode === 'notify';

    const handleSortModeChange = (mode: SortMode) => {
        if (mode === 'notify') {
            setPastFilter('future');
        }
        setSortMode(mode);
    };

    const handlePastFilterChange = (next: PastFilter) => {
        if (isNotifyMode && next !== 'future') {
            return;
        }
        setPastFilter(next);
    };

    const {
        data: rawEvents,
        isLoading: loading,
        error: loadError,
    } = useQuery({
        queryKey: ['calendar', 'events-by-time', activeTeamId, pastFilter, participantFilter],
        queryFn: async ({ signal }) => {
            const teamId = activeTeamId as TeamId;
            const pastEntriesParam =
                pastFilter === 'future'
                    ? 'false'
                    : pastFilter === "All"
                        ? 'true'
                        : 'only';
            const userIdParam =
                participantFilter === "All" ? undefined : participantFilter;
            return getCalendarEventsByEventTime(teamId, {
                pastEntries: pastEntriesParam,
                userId: userIdParam,
                includes: undefined,
                signal,
            });
        },
        enabled: !!activeTeamId,
        staleTime: 5 * 60 * 1000,
    });

    React.useEffect(() => {
        if (loadError) handleError(loadError);
    }, [loadError, handleError]);

    const events = React.useMemo(() => {
        const data = rawEvents ?? [];
        const normalizedSearch = normalizeGreek(includes.trim());

        const filtered = data.filter((ev) => {
            if (!normalizedSearch) return true;

            const parts = [
                ev.eventTitle,
                ev.note,
                ev.locationLabel,
                ev.eventDateTime,
                ev.notifyDateTime,
            ]
                .filter(Boolean)
                .map((x) => normalizeGreek(String(x)))
                .join(' ');

            return parts.includes(normalizedSearch);
        });

        return [...filtered].sort((a, b) =>
            compareEventEntriesForCalendarList(a, b, sortMode, pastFilter)
        );
    }, [rawEvents, includes, sortMode, pastFilter]);

    const nowLocal = new Date();

    const buckets: CalendarEventBuckets | null = isNotifyMode
        ? null
        : bucketCalendarEvents(events, pastFilter, nowLocal);

    const onCreateClick = () => {
        setFolderPickerOpen(true);
    };

    const closeFolderPicker = () => {
        setFolderPickerOpen(false);
    };

    React.useEffect(() => {
        if (!folderPickerOpen || !activeTeamId) return;

        const controller = new AbortController();
        setFoldersLoading(true);

        void (async () => {
            try {
                const data = await getCalendarSeries(activeTeamId as TeamId, {
                    pastEntries: 'true',
                    signal: controller.signal,
                });
                if (!controller.signal.aborted) {
                    setFolders(data ?? []);
                }
            } catch (err: unknown) {
                if (!controller.signal.aborted) {
                    handleError(err);
                    setFolders([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setFoldersLoading(false);
                }
            }
        })();

        return () => controller.abort();
    }, [folderPickerOpen, activeTeamId, handleError]);

    const onPickFolder = (seriesId: string) => {
        setFolderPickerOpen(false);
        router.push(`/calendar/create?seriesId=${encodeURIComponent(seriesId)}`);
    };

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
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const onDeleteClick = (
        eventId: string,
        title: string | null | undefined,
        e: React.MouseEvent
    ) => {
        e.stopPropagation();
        setPendingDeleteEvent({ id: eventId, title });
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
            await invalidateCalendarCache(queryClient);
            setPendingDeleteEvent(null);
        } catch (err: any) {
            handleError(err);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleTransferEvent = (eventId: string) => {
        router.push(`/calendar/events/${eventId}/move-series`);
    };

    const onToggleMarkedForDeletion = async (eventId: string, markedForDeletion: boolean) => {
        if (!activeTeamId) return;
        clearError();
        try {
            await updateEvent(activeTeamId as TeamId, eventId as EventEntryId, { markedForDeletion });
            await invalidateCalendarCache(queryClient);
        } catch (err: any) {
            handleError(err);
        }
    };

    return {
        activeTeamId,
        router,
        uiError,
        clearError,
        includes,
        setIncludes,
        pastFilter,
        handlePastFilterChange,
        participantFilter,
        setParticipantFilter,
        sortMode,
        handleSortModeChange,
        isNotifyMode,
        colorForUser,
        loading,
        events,
        nowLocal,
        buckets,
        onCreateClick,
        folderPickerOpen,
        folders,
        foldersLoading,
        closeFolderPicker,
        onPickFolder,
        onViewClick,
        onEditClick,
        onDeleteClick,
        onToggleMarkedForDeletion,
        pendingDeleteEvent,
        cancelDeleteEvent,
        confirmDeleteEvent,
        deleteLoading,
        handleTransferEvent,
    };
}
