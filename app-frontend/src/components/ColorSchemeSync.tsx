'use client';

import * as React from 'react';
import { useColorScheme } from '@mui/material/styles';
import { THEME_CHROME_COLORS } from '@/lib/colorScheme';

function applyThemeColor(color: string) {
    if (typeof document === 'undefined') return;
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    if (metas.length === 0) {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        meta.setAttribute('content', color);
        document.head.appendChild(meta);
        return;
    }
    metas.forEach((el) => {
        el.removeAttribute('media');
        el.setAttribute('content', color);
    });
}

/**
 * App theme is only light or dark from in-app choice.
 * Device / PWA `prefers-color-scheme` must not change it.
 */
export default function ColorSchemeSync() {
    const { mode, setMode, colorScheme } = useColorScheme();

    React.useLayoutEffect(() => {
        if (mode === 'system') {
            setMode(colorScheme === 'dark' ? 'dark' : 'light');
        }
    }, [mode, colorScheme, setMode]);

    React.useEffect(() => {
        applyThemeColor(
            colorScheme === 'dark' ? THEME_CHROME_COLORS.dark : THEME_CHROME_COLORS.light,
        );
    }, [colorScheme]);

    return null;
}
