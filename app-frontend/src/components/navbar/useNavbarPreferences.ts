'use client';

import { translate as tr } from '@/i18n/translate';
import { useSyncExternalStore } from 'react';
import EuroIcon from '@mui/icons-material/Euro';
import StorefrontIcon from '@mui/icons-material/Storefront';
import FlatwareOutlinedIcon from '@mui/icons-material/FlatwareOutlined';
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import NoteAltOutlinedIcon from '@mui/icons-material/NoteAltOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { readStoredString, writeStoredJson } from '@/lib/prefs/storage';

export const NAVBAR_LINK_OPTIONS = [
    { key: 'finances', get label() { return tr("Finances"); } },
    { key: 'shopping', get label() { return tr("Shopping"); } },
    { key: 'recipes', get label() { return tr("Recipes"); } },
    { key: 'health', get label() { return tr("Health"); } },
    { key: 'goals', get label() { return tr("Goals"); } },
    { key: 'notes', get label() { return tr("Notes"); } },
    { key: 'calendar', get label() { return tr("Calendar"); } },
] as const;

type NavbarLinkKey = (typeof NAVBAR_LINK_OPTIONS)[number]['key'];
type NavbarVisibility = Record<NavbarLinkKey, boolean>;

export const navbarLinkIcons = {
    finances: EuroIcon,
    shopping: StorefrontIcon,
    recipes: FlatwareOutlinedIcon,
    health: MonitorHeartOutlinedIcon,
    goals: EmojiEventsOutlinedIcon,
    notes: NoteAltOutlinedIcon,
    calendar: CalendarMonthIcon,
} satisfies Record<NavbarLinkKey, typeof EuroIcon>;

const changeEvent = 'navbar-preferences-changed';

function parseVisibility(raw: string | null): NavbarVisibility {
    let stored: Record<string, unknown> = {};
    try {
        const parsed: unknown = JSON.parse(raw ?? '{}');
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            stored = parsed as Record<string, unknown>;
        }
    } catch {
        // Use the default visibility for invalid preferences.
    }
    return Object.fromEntries(
        NAVBAR_LINK_OPTIONS.map(({ key }) => {
            const visible = stored[key];
            return [key, typeof visible === 'boolean' ? visible : key !== 'goals'];
        }),
    ) as NavbarVisibility;
}

function getSnapshot() {
    return readStoredString(PREF_KEYS.navbarLinks);
}

function getServerSnapshot() {
    return null;
}

function subscribe(onChange: () => void) {
    function onStorage(event: StorageEvent) {
        if (event.key === PREF_KEYS.navbarLinks || event.key === null) onChange();
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener(changeEvent, onChange);
    return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(changeEvent, onChange);
    };
}

export function useNavbarPreferences() {
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const visibility = parseVisibility(raw);

    function setLinkVisible(key: NavbarLinkKey, visible: boolean) {
        writeStoredJson(PREF_KEYS.navbarLinks, {
            ...parseVisibility(getSnapshot()),
            [key]: visible,
        });
        window.dispatchEvent(new Event(changeEvent));
    }

    return { visibility, setLinkVisible };
}
