'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';

import type { EventEntryDto, EventEntryId, EventSeriesId, TeamId } from '../_types/calendar-types';
import {
    getCalendarEvent,
    getCalendarSeries,
    transferEventToSeries,
    tryCall,
} from '../_api/calendar-client';
import { invalidateCalendarCache } from '../_helpers/invalidateCalendarCache';

type UiError = {
    message: string;
    severity?: 'error' | 'warning' | 'info' | 'success';
};

export function useMoveEventSeriesPage(eventEntryId: EventEntryId) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext() as any;

    const [loading, setLoading] = React.useState(true);
    const [moving, setMoving] = React.useState(false);

    const [event, setEvent] = React.useState<EventEntryDto | null>(null);
    const [series, setSeries] = React.useState<any[]>([]);
    const [currentSeriesId, setCurrentSeriesId] = React.useState<EventSeriesId | null>(null);

    const [error, setError] = React.useState<UiError | null>(null);

    const teamId = (activeTeamId ?? null) as TeamId | null;

    const load = React.useCallback(async () => {
        if (!isLoaded) return;
        if (!isAuthenticated || !teamId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        const [ev, evErr] = await tryCall(getCalendarEvent(teamId, eventEntryId));
        if (evErr || !ev) {
            setEvent(null);
            setLoading(false);
            setError({ message: evErr?.message ?? tr("Failed to load event.") });
            return;
        }

        const [ser, serErr] = await tryCall(getCalendarSeries(teamId, { pastEntries: 'true' }));
        if (serErr) {
            setSeries([]);
            setEvent(ev);
            setCurrentSeriesId((ev.eventSeriesId ?? null) as any);
            setLoading(false);
            setError({ message: serErr.message ?? tr("Failed to load folders.") });
            return;
        }

        setEvent(ev);
        setSeries(ser ?? []);
        setCurrentSeriesId((ev.eventSeriesId ?? null) as any);
        setLoading(false);
    }, [eventEntryId, isLoaded, isAuthenticated, teamId]);

    React.useEffect(() => {
        void load();
    }, [load]);

    const handleMoveToSeries = React.useCallback(
        async (targetSeriesId: EventSeriesId) => {
            if (!teamId) return;
            if (!event) return;

            // no-op
            if ((event.eventSeriesId as any) === targetSeriesId) return;

            setMoving(true);
            setError(null);

            const [updated, moveErr] = await tryCall(
                transferEventToSeries(teamId, event.eventEntryId as any, targetSeriesId)
            );

            if (moveErr || !updated) {
                setMoving(false);
                setError({ message: moveErr?.message ?? tr("Failed to move event.") });
                return;
            }

            setEvent(updated);
            setCurrentSeriesId((updated.eventSeriesId ?? null) as any);

            setMoving(false);

            await invalidateCalendarCache(queryClient);
            router.push('/calendar');
        },
        [teamId, event, router, queryClient]
    );

    const handleCancel = React.useCallback(() => {
        router.push('/calendar');
    }, [router]);

    return {
        isLoaded: !!isLoaded,
        isAuthenticated: !!isAuthenticated,
        activeTeamId: teamId,

        event,
        series,
        currentSeriesId,

        loading,
        moving,
        error,

        handleMoveToSeries,
        handleCancel,
    };
}
