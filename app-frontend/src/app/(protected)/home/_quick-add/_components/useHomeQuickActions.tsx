'use client';

import * as React from 'react';
import { translate as tr } from '@/i18n/translate';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import PickSeriesFolderDialog from '@/app/(protected)/calendar/_components/PickSeriesFolderDialog';
import PickNoteFolderDialog from '@/app/(protected)/notes/_components/PickNoteFolderDialog';
import { getCalendarSeries } from '@/app/(protected)/calendar/_api/calendar-client';
import { calendarKeys } from '@/app/(protected)/calendar/_helpers/calendarKeys';
import { getFolders } from '@/app/(protected)/notes/_api/notes-client';
import { notesKeys } from '@/app/(protected)/notes/_utils/notesKeys';
import type { TeamId as CalendarTeamId } from '@/app/(protected)/calendar/_types/calendar-types';
import type { TeamId as NotesTeamId } from '@/app/(protected)/notes/_types/notes-types';

export function useHomeQuickActions() {
    const router = useRouter();
    const { activeTeamId } = useMeContext();

    const [eventPickerOpen, setEventPickerOpen] = React.useState(false);
    const [notePickerOpen, setNotePickerOpen] = React.useState(false);

    const { data: eventFolders = [], isLoading: eventFoldersLoading } = useQuery({
        queryKey: calendarKeys.seriesStrip(activeTeamId || 'missing'),
        queryFn: ({ signal }) =>
            getCalendarSeries(activeTeamId as CalendarTeamId, {
                pastEntries: 'true',
                signal,
            }),
        enabled: Boolean(activeTeamId && eventPickerOpen),
        staleTime: 5 * 60 * 1000,
    });

    const { data: noteFolders = [], isLoading: noteFoldersLoading } = useQuery({
        queryKey: notesKeys.folders(activeTeamId || 'missing'),
        queryFn: ({ signal }) => getFolders(activeTeamId as NotesTeamId, { signal }),
        enabled: Boolean(activeTeamId && notePickerOpen),
        staleTime: 5 * 60 * 1000,
    });

    const note = { label: tr("Note"), onSelect: () => setNotePickerOpen(true) };
    const event = { label: tr("Event"), onSelect: () => setEventPickerOpen(true) };
    const recent = { label: tr("30 Days"), onSelect: () => router.push('/finances/transactions/ongoing/all') };
    const pay = { label: tr("Pay"), onSelect: () => router.push('/finances/transactions/ongoing/create') };

    const dialogs = (
        <>
            <PickSeriesFolderDialog
                open={eventPickerOpen}
                loading={eventFoldersLoading}
                folders={eventFolders}
                onClose={() => setEventPickerOpen(false)}
                onPick={(seriesId) => {
                    setEventPickerOpen(false);
                    router.push(`/calendar/create?seriesId=${encodeURIComponent(seriesId)}`);
                }}
            />

            <PickNoteFolderDialog
                open={notePickerOpen}
                loading={noteFoldersLoading}
                folders={noteFolders}
                onClose={() => setNotePickerOpen(false)}
                onPick={(folderId) => {
                    setNotePickerOpen(false);
                    router.push(`/notes/create?folderId=${encodeURIComponent(folderId)}`);
                }}
            />
        </>
    );

    return { note, event, recent, pay, dialogs };
}
