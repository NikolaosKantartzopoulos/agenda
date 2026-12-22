'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import useCalendarError from '@/hooks/useCalendarError';
import {
    addEventParticipant,
    deleteEventEntry,
    getCalendarEvent,
    removeEventParticipant,
    updateEvent,
} from '../../../../_api/calendar-client';
import type {
    EventEntryDto,
    TeamId,
    EventEntryId,
} from '../../../../_types/calendar-types';
import {
    suggestNotificationInputFromLocal,
    toLocalDateTimeInputValue,
} from '../../../../_helpers/calendarDateHelpers';
import { invalidateCalendarCache } from '../../../../_helpers/invalidateCalendarCache';

const capitalizeFirst = (s: string) =>
    s.length > 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s;

function parseLocalDateTimeToIso(value: string): string | null {
    if (!value) return null;
    const date2 = new Date(value);
    if (Number.isNaN(date2.getTime())) return null;
    return date2.toISOString();
}

export function useEditCalendarEventPage(eventEntryId: string) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const { uiError, clearError, handleError } = useCalendarError();

    const [participants, setParticipants] = React.useState<string[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [saving, setSaving] = React.useState(false);
    const [deleteOpen, setDeleteOpen] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);
    const [isDirty, setIsDirty] = React.useState(false);

    const [event, setEvent] = React.useState<EventEntryDto | null>(null);

    const [title, setTitle] = React.useState('');
    const [note, setNote] = React.useState('');
    const [location, setLocation] = React.useState('');
    const [eventDate, setEventDate] = React.useState('');
    const [endDate, setEndDate] = React.useState('');
    const [notifyDate, setNotifyDate] = React.useState('');
    const [markedForDeletion, setMarkedForDeletion] = React.useState(false);
    const [savedEventDate, setSavedEventDate] = React.useState('');
    const [savedEndDate, setSavedEndDate] = React.useState('');
    const [emailTeam, setEmailTeam] = React.useState(true);
    const scheduleChanged = eventDate !== savedEventDate || endDate !== savedEndDate;
    const members = userContextData?.currentTeam?.teamMembers ?? [];
    const isValid =
        !!activeTeamId &&
        !!eventEntryId &&
        title.trim() !== '' &&
        eventDate.trim() !== '';

    const loadEvent = React.useCallback(async (signal: AbortSignal) => {
        if (!activeTeamId || !eventEntryId) return;

        setLoading(true);
        clearError();

        try {
            const teamId = activeTeamId as TeamId;

            const found = await getCalendarEvent(teamId, eventEntryId as EventEntryId, { signal });
            if (signal.aborted) return;

            if (!found) {
                setEvent(null);
                return;
            }

            setEvent(found);

            setTitle(found.eventTitle ?? '');
            setNote(found.note ?? '');
            setLocation(found.locationLabel ?? '');
            setParticipants(found.participantUsernames ?? []);
            setMarkedForDeletion(Boolean(found.markedForDeletion));
            const eventDt = found.eventDateTime ? new Date(found.eventDateTime) : null;
            const eventDateValue = eventDt ? toLocalDateTimeInputValue(eventDt) : '';
            setEventDate(eventDateValue);
            setSavedEventDate(eventDateValue);

            const endDateValue = found.endDateTime
                ? toLocalDateTimeInputValue(new Date(found.endDateTime))
                : '';
            setEndDate(endDateValue);
            setSavedEndDate(endDateValue);
            setEmailTeam(true);

            if (found.notifyDateTime) {
                const notifyDt = new Date(found.notifyDateTime);
                setNotifyDate(toLocalDateTimeInputValue(notifyDt));
            } else {
                setNotifyDate('');
            }

            setIsDirty(false);
        } catch (e: any) {
            if (e?.name === 'AbortError') return;
            handleError(e);
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [activeTeamId, eventEntryId, clearError, handleError]);

    React.useEffect(() => {
        if (!activeTeamId || !eventEntryId) return;

        const controller = new AbortController();
        void loadEvent(controller.signal);

        return () => controller.abort();
    }, [activeTeamId, eventEntryId, loadEvent]);

    const persistChanges = React.useCallback(async (): Promise<boolean> => {
        if (!isValid || !activeTeamId || !eventEntryId) return false;

        setSaving(true);
        clearError();

        try {
            const teamId = activeTeamId as TeamId;
            const oldSet = new Set(event?.participantUsernames ?? []);
            const newSet = new Set(participants);
            const eventDateIso = parseLocalDateTimeToIso(eventDate);
            if (!eventDateIso) {
                throw {
                    code: 'event_datetime_required',
                    message: tr("Please provide a valid event date/time."),
                };
            }
            for (const username2 of newSet) {
                if (!oldSet.has(username2)) {
                    await addEventParticipant(teamId, eventEntryId, username2);
                }
            }

            for (const username3 of oldSet) {
                if (!newSet.has(username3)) {
                    await removeEventParticipant(teamId, eventEntryId, username3);
                }
            }
            let endDateIso: string | null = null;
            if (endDate) {
                const ed = parseLocalDateTimeToIso(endDate);
                if (!ed) {
                    throw {
                        code: 'end_datetime_invalid',
                        message: tr("Please provide a valid end date/time or clear it."),
                    };
                }
                if (new Date(ed) < new Date(eventDateIso)) {
                    throw {
                        code: 'end_before_event',
                        message: tr("End time must be on or after the event start."),
                    };
                }
                endDateIso = ed;
            }

            let notifyDateIso: string | null = null;
            if (notifyDate) {
                const nd = parseLocalDateTimeToIso(notifyDate);
                if (!nd) {
                    throw {
                        code: 'notify_datetime_invalid',
                        message: tr("Please provide a valid notification date/time or clear it."),
                    };
                }

                if (new Date(nd) >= new Date(eventDateIso)) {
                    throw {
                        code: 'notify_after_event',
                        message: tr("Notification must be before the event."),
                    };
                }

                notifyDateIso = nd;
            }

            const timeChanged = eventDate !== savedEventDate || endDate !== savedEndDate;
            const updated = await updateEvent(teamId, eventEntryId as EventEntryId, {
                eventTitle: title.trim(),
                eventDateTime: eventDateIso,
                endDateTime: endDateIso,
                notifyDateTime: notifyDateIso,
                note: note.trim() || null,
                locationLabel: location.trim() || null,
                markedForDeletion,
                ...(timeChanged && !emailTeam ? { suppressTeamEmail: true } : {}),
            });

            setEvent(updated);
            setSavedEventDate(eventDate);
            setSavedEndDate(endDate);
            setEmailTeam(true);
            setMarkedForDeletion(Boolean(updated.markedForDeletion));
            setIsDirty(false);
            await invalidateCalendarCache(queryClient);
            return true;
        } catch (e: any) {
            handleError(e);
            return false;
        } finally {
            setSaving(false);
        }
    }, [
        isValid,
        activeTeamId,
        eventEntryId,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        emailTeam,
        savedEventDate,
        savedEndDate,
        queryClient,
        participants,
        event,
        handleError,
        clearError,
    ]);

    const onSave = React.useCallback(async () => {
        const ok = await persistChanges();
        if (ok) router.replace('/calendar');
    }, [persistChanges, router]);

    const onDeleteClick = React.useCallback(() => {
        if (saving || deleting || !event) return;
        setDeleteOpen(true);
    }, [saving, deleting, event]);

    const cancelDelete = React.useCallback(() => {
        if (!deleting) setDeleteOpen(false);
    }, [deleting]);

    const confirmDelete = React.useCallback(async () => {
        if (!activeTeamId || !eventEntryId || deleting) return;
        setDeleting(true);
        clearError();
        try {
            await deleteEventEntry(activeTeamId as TeamId, eventEntryId as EventEntryId);
            await invalidateCalendarCache(queryClient);
            setDeleteOpen(false);
            router.replace('/calendar');
        } catch (e: any) {
            setDeleteOpen(false);
            handleError(e);
        } finally {
            setDeleting(false);
        }
    }, [activeTeamId, eventEntryId, deleting, clearError, queryClient, router, handleError]);

    const onBack = React.useCallback(async () => {
        if (saving || deleting) return;
        if (isDirty) {
            if (!isValid) return;
            const ok = await persistChanges();
            if (!ok) return;
        }
        router.back();
    }, [saving, deleting, isDirty, isValid, persistChanges, router]);

    const onToggleMarkedForDeletion = React.useCallback(async () => {
        if (!activeTeamId || !eventEntryId || saving) return;
        const next = !markedForDeletion;
        setMarkedForDeletion(next);
        clearError();
        try {
            const updated = await updateEvent(
                activeTeamId as TeamId,
                eventEntryId as EventEntryId,
                { markedForDeletion: next }
            );
            setEvent((prev) => (prev ? { ...prev, ...updated } : updated));
            setMarkedForDeletion(Boolean(updated.markedForDeletion));
            await invalidateCalendarCache(queryClient);
        } catch (e: any) {
            setMarkedForDeletion(!next);
            handleError(e);
        }
    }, [
        activeTeamId,
        eventEntryId,
        saving,
        markedForDeletion,
        queryClient,
        clearError,
        handleError,
    ]);

    const deleteOpenRef = React.useRef(deleteOpen);
    deleteOpenRef.current = deleteOpen;

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (deleteOpenRef.current) return;
                e.preventDefault();
                void onBack();
            }
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                if (deleteOpenRef.current) return;
                if (isValid && !saving) {
                    void onSave();
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isValid, saving, onSave, onBack]);

    const savingRef = React.useRef(saving);
    const deletingRef = React.useRef(deleting);
    savingRef.current = saving;
    deletingRef.current = deleting;

    // Extra history entry so browser Back leaves without saving. The on-screen Back button still saves.
    React.useEffect(() => {
        window.history.pushState({ calendarEditGuard: true }, '');

        const onPopState = () => {
            if (savingRef.current || deletingRef.current) {
                window.history.pushState({ calendarEditGuard: true }, '');
                return;
            }
            router.back();
        };

        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [router]);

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

    const onNotifyDateChange = (value2: string) => {
        if (eventDate && new Date(value2) >= new Date(eventDate)) {
            const before = new Date(new Date(eventDate).getTime() - 3600000);
            setNotifyDate(toLocalDateTimeInputValue(before));
        } else {
            setNotifyDate(value2);
        }
    };

    const onTitleChange = (value: string) => setTitle(capitalizeFirst(value));
    const onNoteChange = (value: string) => setNote(capitalizeFirst(value));

    const onFormChange = () => {
        setIsDirty(true);
        if (uiError) clearError();
    };

    return {
        activeTeamId,
        uiError,
        clearError,
        loading,
        saving,
        deleteOpen,
        deleting,
        isDirty,
        event,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        onToggleMarkedForDeletion,
        emailTeam,
        scheduleChanged,
        onToggleEmailTeam: () => setEmailTeam((current) => !current),
        participants,
        setParticipants,
        members,
        isValid,
        onBack,
        onDeleteClick,
        cancelDelete,
        confirmDelete,
        onSave,
        onTitleChange,
        onNoteChange,
        onLocationChange: setLocation,
        onEventDateChange,
        onEndDateChange,
        onNotifyDateChange,
        onFormChange,
    };
}
