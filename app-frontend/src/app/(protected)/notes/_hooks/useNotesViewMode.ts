'use client';

import * as React from 'react';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

export type NotesViewMode = 'grid' | 'list';

const VIEW_MODES = ['grid', 'list'] as const;

export function useNotesViewMode() {
    return useStoredEnumPreference<NotesViewMode>(
        PREF_KEYS.notesViewMode,
        'grid',
        VIEW_MODES,
    );
}
