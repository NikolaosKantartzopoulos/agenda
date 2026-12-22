'use client';

import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

export type CalendarEventViewMode = 'cards' | 'compact';

const VIEW_MODES = ['cards', 'compact'] as const;

export function useCalendarEventViewMode() {
    return useStoredEnumPreference<CalendarEventViewMode>(
        PREF_KEYS.calendarEventViewMode,
        'cards',
        VIEW_MODES,
    );
}
