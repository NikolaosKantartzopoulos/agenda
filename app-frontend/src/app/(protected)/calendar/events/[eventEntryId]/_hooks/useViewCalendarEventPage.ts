'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import { getCalendarEvent, getCalendarSeries } from '../../../_api/calendar-client';
import type { EventEntryDto, EventEntryId, TeamId } from '../../../_types/calendar-types';
import { calendarKeys } from '../../../_helpers/calendarKeys';

export function useViewCalendarEventPage(eventEntryId: string) {
    const router = useRouter();
    const { activeTeamId, userContextData } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();

    const [event, setEvent] = React.useState<EventEntryDto | null>(null);
    const [loading, setLoading] = React.useState(false);

    const members = userContextData?.currentTeam?.teamMembers ?? [];

    const { data: seriesList = [] } = useQuery({
        queryKey: calendarKeys.seriesStrip(activeTeamId || 'missing'),
        queryFn: ({ signal }) =>
            getCalendarSeries(activeTeamId as TeamId, { pastEntries: 'true', signal }),
        enabled: !!activeTeamId,
        staleTime: 5 * 60 * 1000,
    });

    const seriesTitle = React.useMemo(() => {
        if (!event?.eventSeriesId) return null;
        return seriesList.find((s) => s.eventSeriesId === event.eventSeriesId)?.seriesTitle ?? null;
    }, [event?.eventSeriesId, seriesList]);

    React.useEffect(() => {
        if (!activeTeamId || !eventEntryId) return;

        const controller = new AbortController();
        setLoading(true);
        clearError();

        void getCalendarEvent(activeTeamId as TeamId, eventEntryId as EventEntryId, {
            signal: controller.signal,
        })
            .then((found) => {
                if (controller.signal.aborted) return;
                setEvent(found ?? null);
            })
            .catch((e: unknown) => {
                if ((e as { name?: string })?.name === 'AbortError') return;
                handleError(e);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [activeTeamId, eventEntryId, clearError, handleError]);

    const onBack = () => {
        router.back();
    };

    const onEdit = () => {
        if (!eventEntryId) return;
        router.push(`/calendar/events/${encodeURIComponent(eventEntryId)}/edit`);
    };

    const onOpenSeries = () => {
        if (!event?.eventSeriesId) return;
        router.push(`/calendar/series/${encodeURIComponent(event.eventSeriesId)}`);
    };

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                router.back();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [router]);

    return {
        activeTeamId,
        uiError,
        clearError,
        loading,
        event,
        seriesTitle,
        members,
        onBack,
        onEdit,
        onOpenSeries,
    };
}
