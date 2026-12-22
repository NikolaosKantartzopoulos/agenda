'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import {
    createEventSeries,
    deleteAllEmptyEventSeries,
    getCalendarSeries,
} from '../../_api/calendar-client';
import type { ParticipantFilter } from '../../_components/ParticipantFilterBar';
import { invalidateCalendarCache } from '../../_helpers/invalidateCalendarCache';
import type { EventSeriesDto, TeamId } from '../../_types/calendar-types';
import { normalizeGreek } from '@/lib/ui/utilities';
import { PREF_KEYS, teamParticipantFilterKey } from '@/lib/prefs/keys';
import {
    useStoredBooleanPreference,
    useStoredStringPreference,
} from '@/lib/prefs/useStoredPreference';

export function useCalendarSeriesListPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();

    const [series, setSeries] = React.useState<EventSeriesDto[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [includes, setIncludes] = React.useState('');
    const [showPast, setShowPast] = useStoredBooleanPreference(
        PREF_KEYS.calendarSeriesShowPast,
        true,
    );
    const participantKey = activeTeamId
        ? teamParticipantFilterKey(PREF_KEYS.calendarSeriesParticipantFilter, activeTeamId)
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
    const [refreshTick, setRefreshTick] = React.useState(0);

    const [createOpen, setCreateOpen] = React.useState(false);
    const [newSeriesTitle, setNewSeriesTitle] = React.useState('');
    const [createSubmitting, setCreateSubmitting] = React.useState(false);

    const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false);
    const [bulkDeleting, setBulkDeleting] = React.useState(false);

    const loadSeries = React.useCallback(async (signal: AbortSignal) => {
        if (!activeTeamId) return;
        setLoading(true);
        clearError();

        try {
            const teamId = activeTeamId as TeamId;

            const userIdParam =
                participantFilter === "All" ? undefined : participantFilter;

            const data = await getCalendarSeries(teamId, {
                pastEntries: showPast ? 'true' : 'false',
                userId: userIdParam,
                includes: undefined,
                signal,
            });

            const allSeries = data ?? [];

            const normalizedSearch = normalizeGreek(includes.trim());

            const filtered = allSeries.filter((s) => {
                if (!normalizedSearch) return true;

                const haystack = normalizeGreek(
                    [s.seriesTitle, s.createdAt, s.updatedAt]
                        .filter(Boolean)
                        .join(' ')
                );

                return haystack.includes(normalizedSearch);
            });

            const sorted = [...filtered].sort((a, b) => {
                const da = new Date(a.updatedAt ?? a.createdAt).getTime();
                const db = new Date(b.updatedAt ?? b.createdAt).getTime();
                return db - da;
            });

            if (signal.aborted) return;

            setSeries(sorted);
        } catch (e: any) {
            if (e?.name === 'AbortError') return;
            handleError(e);
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [activeTeamId, showPast, participantFilter, includes, clearError, handleError]);

    React.useEffect(() => {
        if (!activeTeamId) return;

        const controller = new AbortController();
        void loadSeries(controller.signal);

        return () => controller.abort();
    }, [activeTeamId, loadSeries, refreshTick]);

    const onRefreshClick = () => {
        setRefreshTick((x) => x + 1);
    };

    const onBackClick = () => {
        router.push('/calendar');
    };

    const goToSeries = (id: string) => {
        router.push(`/calendar/series/${encodeURIComponent(id)}`);
    };

    const openCreateDialog = () => {
        setNewSeriesTitle('');
        setCreateOpen(true);
    };

    const closeCreateDialog = () => {
        if (createSubmitting) return;
        setCreateOpen(false);
        setNewSeriesTitle('');
    };

    const submitCreateSeries = async () => {
        const title = newSeriesTitle.trim();
        if (!activeTeamId || !title) return;

        setCreateSubmitting(true);
        try {
            const created = await createEventSeries({
                seriesTitle: title,
            });
            await invalidateCalendarCache(queryClient);
            setCreateOpen(false);
            setNewSeriesTitle('');
            setRefreshTick((x) => x + 1);
            goToSeries(created.eventSeriesId);
        } catch (e) {
            handleError(e);
        } finally {
            setCreateSubmitting(false);
        }
    };

    const sorted = [...series].sort((a, b) => {
        const titleA = normalizeGreek(a.seriesTitle ?? '').toLocaleLowerCase();
        const titleB = normalizeGreek(b.seriesTitle ?? '').toLocaleLowerCase();
        return titleA.localeCompare(titleB, undefined, { sensitivity: 'base' });
    });

    const emptySeriesCount = sorted.filter((s) => (s.eventCount ?? 0) === 0).length;

    const confirmBulkDeleteEmpty = async () => {
        if (!activeTeamId || emptySeriesCount === 0) return;
        setBulkDeleting(true);
        try {
            await deleteAllEmptyEventSeries(activeTeamId as TeamId);
            await invalidateCalendarCache(queryClient);
            setBulkDeleteOpen(false);
            setRefreshTick((x) => x + 1);
        } catch (e) {
            handleError(e);
        } finally {
            setBulkDeleting(false);
        }
    };

    return {
        activeTeamId,
        uiError,
        clearError,
        series,
        loading,
        includes,
        setIncludes,
        showPast,
        setShowPast,
        participantFilter,
        setParticipantFilter,
        createOpen,
        newSeriesTitle,
        setNewSeriesTitle,
        createSubmitting,
        bulkDeleteOpen,
        setBulkDeleteOpen,
        bulkDeleting,
        sorted,
        emptySeriesCount,
        onRefreshClick,
        onBackClick,
        goToSeries,
        openCreateDialog,
        closeCreateDialog,
        submitCreateSeries,
        confirmBulkDeleteEmpty,
    };
}
