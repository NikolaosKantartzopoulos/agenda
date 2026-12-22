import type { EventEntryDto } from '../_types/calendar-types';

export type CalendarPageSortMode = 'event' | 'notify';
export type CalendarPagePastFilter = 'future' | 'All' | 'past';

/**
 * Matches `/calendar` default list ordering: future → ascending primary time (next-up first);
 * past / All → descending. Tie-break on id for stable order.
 */
export function compareEventEntriesForCalendarList(
    event2: EventEntryDto,
    event3: EventEntryDto,
    sortMode: CalendarPageSortMode,
    pastFilter: CalendarPagePastFilter
): number {
    const aPrimary =
        sortMode === 'event' ? event2.eventDateTime : event2.notifyDateTime ?? event2.eventDateTime;
    const bPrimary =
        sortMode === 'event' ? event3.eventDateTime : event3.notifyDateTime ?? event3.eventDateTime;

    const da = new Date(aPrimary ?? '').getTime();
    const db = new Date(bPrimary ?? '').getTime();

    if (Number.isNaN(da) && Number.isNaN(db)) return 0;
    if (Number.isNaN(da)) return 1;
    if (Number.isNaN(db)) return -1;

    if (da !== db) {
        if (pastFilter === 'past' || pastFilter === "All") {
            return db - da;
        }
        return da - db;
    }

    return event2.eventEntryId.localeCompare(event3.eventEntryId);
}

/** Future-only buckets on the calendar page (this week / month / year) — always by event time, ascending. */
export function compareEventEntriesByEventTimeAsc(event4: EventEntryDto, event5: EventEntryDto): number {
    return compareEventEntriesForCalendarList(event4, event5, 'event', 'future');
}
