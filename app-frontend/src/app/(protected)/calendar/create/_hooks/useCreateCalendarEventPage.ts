'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import { createEventEntry, addEventParticipant, getCalendarSeries } from '../../_api/calendar-client';
import type { TeamId, EventSeriesId } from '../../_types/calendar-types';
import {
    roundUpToNext15Min,
    suggestNotificationInputFromLocal,
    toLocalDateTimeInputValue,
} from '../../_helpers/calendarDateHelpers';
import { calendarKeys } from '../../_helpers/calendarKeys';
import { invalidateCalendarCache } from '../../_helpers/invalidateCalendarCache';

const capitalizeFirst = (s: string) =>
    s.length > 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s;

function parseLocalDateTimeToIso(value: string): string | null {
    if (!value) return null;
    const date2 = new Date(value);
    if (Number.isNaN(date2.getTime())) return null;
    return date2.toISOString();
}

export function useCreateCalendarEventPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const searchParams = useSearchParams();
    const seriesIdFromQuery = searchParams.get('seriesId');

    const { activeTeamId, userContextData } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();

    const titleFieldError = fieldErrorFor(uiError?.fieldErrors, 'eventTitle');
    const eventDateFieldError = fieldErrorFor(uiError?.fieldErrors, 'eventDateTime');

    const titleRef = React.useRef<HTMLInputElement | null>(null);

    const [eventDate, setEventDate] = React.useState(() => {
        const rounded = roundUpToNext15Min(new Date());
        return toLocalDateTimeInputValue(rounded);
    });

    const [notifyDate, setNotifyDate] = React.useState(() => {
        const rounded = roundUpToNext15Min(new Date());
        const eventLocal = toLocalDateTimeInputValue(rounded);
        return suggestNotificationInputFromLocal(eventLocal) || '';
    });

    const [title, setTitle] = React.useState('');
    const [note, setNote] = React.useState('');
    const [location, setLocation] = React.useState('');
    const [endDate, setEndDate] = React.useState('');
    const [markedForDeletion, setMarkedForDeletion] = React.useState(false);
    const [emailTeam, setEmailTeam] = React.useState(true);
    const members = userContextData?.currentTeam?.teamMembers ?? [];
    const [selectedUsernames, setSelectedUsernames] = React.useState<string[]>([]);

    const [loading, setLoading] = React.useState(false);
    const [isDirty, setIsDirty] = React.useState(false);

    const { data: seriesList = [] } = useQuery({
        queryKey: calendarKeys.seriesStrip(activeTeamId || 'missing'),
        queryFn: ({ signal }) =>
            getCalendarSeries(activeTeamId as TeamId, { pastEntries: 'true', signal }),
        enabled: Boolean(activeTeamId && seriesIdFromQuery),
        staleTime: 5 * 60 * 1000,
    });

    const folderTitle = React.useMemo(() => {
        if (!seriesIdFromQuery) return null;
        return seriesList.find((s) => s.eventSeriesId === seriesIdFromQuery)?.seriesTitle ?? null;
    }, [seriesIdFromQuery, seriesList]);

    const onBack = React.useCallback(() => {
        if (seriesIdFromQuery) {
            router.push(`/calendar/series/${encodeURIComponent(seriesIdFromQuery)}`);
        } else {
            router.push('/calendar');
        }
    }, [router, seriesIdFromQuery]);

    const onClear = () => {
        setTitle('');
        setNote('');
        setLocation('');
        setEndDate('');
        setMarkedForDeletion(false);
        setEmailTeam(true);

        const rounded = roundUpToNext15Min(new Date());
        const roundedLocal = toLocalDateTimeInputValue(rounded);
        setEventDate(roundedLocal);
        setNotifyDate(suggestNotificationInputFromLocal(roundedLocal) || '');

        setSelectedUsernames([]);
        setIsDirty(false);
        clearError();
    };

    const toggleUser = (username: string) => {
        setSelectedUsernames((prev) =>
            prev.includes(username) ? prev.filter((u) => u !== username) : [...prev, username]
        );
    };

    const isValid =
        !!activeTeamId && title.trim() !== '' && eventDate.trim() !== '';

    const onCreate = React.useCallback(async () => {
        if (!isValid || !activeTeamId) return;
        setLoading(true);
        clearError();

        try {
            const teamId = activeTeamId as TeamId;

            const eventDateIso = parseLocalDateTimeToIso(eventDate);
            const endDateIso = parseLocalDateTimeToIso(endDate || '');
            const notifyDateIso = parseLocalDateTimeToIso(notifyDate || '');

            if (!eventDateIso) {
                throw {
                    code: 'event_datetime_required',
                    message: tr("Please provide a valid event date/time."),
                };
            }

            if (endDate && !endDateIso) {
                throw {
                    code: 'end_datetime_invalid',
                    message: tr("Please provide a valid end date/time or clear it."),
                };
            }

            if (endDateIso && new Date(endDateIso) < new Date(eventDateIso)) {
                throw {
                    code: 'end_before_event',
                    message: tr("End time must be on or after the event start."),
                };
            }

            const event = await createEventEntry({
                ...(seriesIdFromQuery
                    ? { eventSeriesId: seriesIdFromQuery as EventSeriesId }
                    : {}),
                eventTitle: title.trim(),
                eventDateTime: eventDateIso,
                endDateTime: endDateIso ?? null,
                notifyDateTime: notifyDateIso ?? null,
                note: note.trim() || null,
                locationLabel: location.trim() || null,
                markedForDeletion,
                ...(!emailTeam ? { suppressTeamEmail: true } : {}),
            });

            if (selectedUsernames.length > 0) {
                for (const username of selectedUsernames) {
                    try {
                        await addEventParticipant(teamId, event.eventEntryId, username);
                    } catch (e) {
                        // eslint-disable-next-line no-console
                        console.warn(tr("Failed to add participant"), username, e);
                    }
                }
            }

            await invalidateCalendarCache(queryClient);

            router.push('/calendar');
        } catch (e: any) {
            handleError(e);
        } finally {
            setLoading(false);
        }
    }, [
        isValid,
        activeTeamId,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        emailTeam,
        selectedUsernames,
        seriesIdFromQuery,
        router,
        queryClient,
        handleError,
        clearError,
    ]);

    React.useEffect(() => {
        titleRef.current?.focus();
    }, []);

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onBack();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onBack]);

    const onTitleChange = (value: string) => setTitle(capitalizeFirst(value));
    const onNoteChange = (value: string) => setNote(capitalizeFirst(value));

    const onEventDateChange = (value: string) => {
        setEventDate(value);
        const suggested = suggestNotificationInputFromLocal(value);
        setNotifyDate(suggested || '');
        if (endDate && new Date(endDate) < new Date(value)) {
            setEndDate('');
        }
    };

    const onEndDateChange = (value: string) => {
        if (eventDate && value && new Date(value) < new Date(eventDate)) {
            setEndDate(eventDate);
        } else {
            setEndDate(value);
        }
    };

    const onNotifyDateChange = (value: string) => {
        if (eventDate && new Date(value) >= new Date(eventDate)) {
            const before = new Date(new Date(eventDate).getTime() - 3600000);
            setNotifyDate(toLocalDateTimeInputValue(before));
        } else {
            setNotifyDate(value);
        }
    };

    const onFormChange = () => {
        setIsDirty(true);
        if (uiError) clearError();
    };

    return {
        activeTeamId,
        seriesIdFromQuery,
        folderTitle,
        uiError,
        clearError,
        titleFieldError,
        eventDateFieldError,
        titleRef,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        setMarkedForDeletion,
        emailTeam,
        onToggleEmailTeam: () => setEmailTeam((current) => !current),
        members,
        selectedUsernames,
        setSelectedUsernames,
        loading,
        isDirty,
        isValid,
        onBack,
        onClear,
        toggleUser,
        onCreate,
        onTitleChange,
        onNoteChange,
        onLocationChange: setLocation,
        onEventDateChange,
        onEndDateChange,
        onNotifyDateChange,
        onFormChange,
    };
}
