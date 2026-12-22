'use client';

import { useSyncExternalStore } from 'react';
import { PREF_KEYS } from './keys';
import { readStoredString, writeStoredEnum } from './storage';

const minSize = 6;
const maxSize = 20;
const sizes = Array.from({ length: maxSize - minSize + 1 }, (_, index) => String(minSize + index));

export const typographyOptions = [
    { key: PREF_KEYS.uiTextSize, sizes, defaultSize: '13' },
    { key: PREF_KEYS.uiHeaderSize, sizes, defaultSize: '14' },
    { key: PREF_KEYS.uiSmallTextSize, sizes, defaultSize: '12' },
] as const;

const changeEvent = 'typography-preferences-changed';

function subscribe(onChange: () => void) {
    function onStorage(event: StorageEvent) {
        if (event.key === null || typographyOptions.some(({ key }) => key === event.key)) {
            onChange();
        }
    }

    window.addEventListener(changeEvent, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(changeEvent, onChange);
        window.removeEventListener('storage', onStorage);
    };
}

function useTypographySize({ key, defaultSize }: (typeof typographyOptions)[number]) {
    return useSyncExternalStore(
        subscribe,
        () => {
            const storedSize = Number(readStoredString(key));
            if (!Number.isInteger(storedSize) || storedSize < minSize) return defaultSize;
            return String(Math.min(storedSize, maxSize));
        },
        () => defaultSize,
    );
}

export function useTypographyPreferences() {
    const textSize = useTypographySize(typographyOptions[0]);
    const headerSize = useTypographySize(typographyOptions[1]);
    const smallTextSize = useTypographySize(typographyOptions[2]);
    return { textSize, headerSize, smallTextSize };
}

export function setTypographySize(key: (typeof typographyOptions)[number]['key'], size: string) {
    if (!sizes.includes(size)) return;

    writeStoredEnum(key, size);
    window.dispatchEvent(new Event(changeEvent));
}
