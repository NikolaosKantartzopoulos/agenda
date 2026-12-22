import { intlLocale } from '@/i18n/locale';
import type { EventEntryDto } from '../_types/calendar-types';
import { compareEventEntriesByEventTimeAsc } from './compareCalendarEvents';

export type PastFilter = 'future' | 'All' | 'past';

export function eventLocalYearMonthKey(iso: string | null | undefined): string | null {
    if (!iso) return null;
    const date2 = new Date(iso);
    if (Number.isNaN(date2.getTime())) return null;
    return `${date2.getFullYear()}-${String(date2.getMonth() + 1).padStart(2, '0')}`;
}

export function formatEventMonthHeading(iso: string | null | undefined): string {
    if (!iso) return '';
    const date3 = new Date(iso);
    if (Number.isNaN(date3.getTime())) return '';
    return date3.toLocaleDateString(intlLocale(), { month: 'long', year: 'numeric' });
}

export type CalendarEventBuckets = {
    pastEvents: EventEntryDto[];
    thisWeekEvents: EventEntryDto[];
    thisMonthEvents: EventEntryDto[];
    yearBuckets: Map<number, EventEntryDto[]>;
    sortedYears: number[];
};

export function bucketCalendarEvents(
    events: EventEntryDto[],
    pastFilter: PastFilter,
    nowLocal: Date
): CalendarEventBuckets {
    const pastEvents: EventEntryDto[] = [];
    const thisWeekEvents: EventEntryDto[] = [];
    const thisMonthEvents: EventEntryDto[] = [];
    const yearBuckets = new Map<number, EventEntryDto[]>();

    const weekAhead = new Date(nowLocal.getTime() + 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(nowLocal.getFullYear(), nowLocal.getMonth(), 1);
    const endOfMonth = new Date(
        nowLocal.getFullYear(),
        nowLocal.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
    );

    for (const ev of events) {
        if (!ev.eventDateTime) continue;
        const date4 = new Date(ev.eventDateTime);
        if (Number.isNaN(date4.getTime())) continue;

        if (date4 < nowLocal) {
            if (pastFilter === 'future') {
                continue;
            }
            pastEvents.push(ev);
            continue;
        }

        if (pastFilter === 'past') {
            continue;
        }

        if (date4 >= nowLocal && date4 < weekAhead) {
            thisWeekEvents.push(ev);
            continue;
        }

        if (date4 >= startOfMonth && date4 <= endOfMonth) {
            thisMonthEvents.push(ev);
            continue;
        }

        const year = date4.getFullYear();
        if (!yearBuckets.has(year)) {
            yearBuckets.set(year, []);
        }
        yearBuckets.get(year)!.push(ev);
    }

    pastEvents.sort((a, b) => {
        const da = new Date(a.eventDateTime ?? '').getTime();
        const db = new Date(b.eventDateTime ?? '').getTime();
        return db - da;
    });

    thisWeekEvents.sort(compareEventEntriesByEventTimeAsc);
    thisMonthEvents.sort(compareEventEntriesByEventTimeAsc);
    for (const [year, list] of yearBuckets.entries()) {
        list.sort(compareEventEntriesByEventTimeAsc);
        yearBuckets.set(year, list);
    }

    const sortedYears = Array.from(yearBuckets.keys()).sort((a, b) => a - b);

    return { pastEvents, thisWeekEvents, thisMonthEvents, yearBuckets, sortedYears };
}

export function filterEventsByPastFilter(
    events: EventEntryDto[],
    pastFilter: PastFilter,
    nowLocal: Date,
): EventEntryDto[] {
    if (pastFilter === "All") return events;

    return events.filter((ev) => {
        if (!ev.eventDateTime) return pastFilter === 'future';
        const date = new Date(ev.eventDateTime);
        if (Number.isNaN(date.getTime())) return pastFilter === 'future';
        if (pastFilter === 'future') return date >= nowLocal;
        return date < nowLocal;
    });
}
