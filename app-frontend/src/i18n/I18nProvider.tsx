'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { elGR, enUS } from '@mui/material/locale';
import {
    applyDeviceLanguage, DEFAULT_DEVICE_LANGUAGE, getAppLocale, LANGUAGE_CHANGE_EVENT,
    readDeviceLanguage, saveDeviceLanguage, type AppLocale, type DeviceLanguage,
} from './locale';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { enMessages, type MessageKey } from './messages/en';
import { elMessages } from './messages/el';
import { resolveMessage } from './resolve';

type I18nContextValue = {
    locale: AppLocale;
    language: DeviceLanguage;
    setLanguage: (language: DeviceLanguage) => void;
    t: (key: MessageKey) => string;
};
const I18nContext = React.createContext<I18nContextValue | null>(null);
const MESSAGES = { en: enMessages, el: elMessages } as const;

export default function I18nProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [language, setLanguageState] = React.useState<DeviceLanguage>(DEFAULT_DEVICE_LANGUAGE);
    React.useEffect(() => {
        function syncLanguage() {
            const next = readDeviceLanguage();
            applyDeviceLanguage(next);
            setLanguageState(next);
        }
        function onStorage(event: StorageEvent) {
            if (event.key === PREF_KEYS.uiLanguage || event.key === null) syncLanguage();
        }
        syncLanguage();
        window.addEventListener('storage', onStorage);
        // Same-tab changes also work when localStorage is unavailable.
        function onLanguageChange() {
            setLanguageState(getAppLocale() === 'en' ? 'en' : 'gr');
        }
        window.addEventListener(LANGUAGE_CHANGE_EVENT, onLanguageChange);
        return () => {
            window.removeEventListener('storage', onStorage);
            window.removeEventListener(LANGUAGE_CHANGE_EVENT, onLanguageChange);
        };
    }, []);

    const locale: AppLocale = language === 'gr' ? 'el' : 'en';
    React.useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);
    const outerTheme = useTheme();
    const localizedTheme = React.useMemo(() => ({
        ...outerTheme,
        components: { ...outerTheme.components, ...(locale === 'el' ? elGR : enUS).components },
    }), [outerTheme, locale]);
    const messages = MESSAGES[locale];
    const t = React.useCallback(
        (key: MessageKey) => resolveMessage(messages, key) ?? key,
        [messages],
    );
    const value = React.useMemo(
        () => ({ locale, language, setLanguage: saveDeviceLanguage, t }),
        [locale, language, t],
    );
    return (
        <I18nContext.Provider value={value}>
            {/* Rebuild memoized labels outside login while preserving the login form's state. */}
            {/* Keep palette.mode aligned with the outer provider for theme-dependent cell styles. */}
            <ThemeProvider theme={localizedTheme} forceThemeRerender>
                <React.Fragment key={pathname === '/auth/login' ? 'login' : locale}>
                    {children}
                </React.Fragment>
            </ThemeProvider>
        </I18nContext.Provider>
    );
}

export function useI18n(): I18nContextValue {
    const ctx = React.useContext(I18nContext);
    if (!ctx) throw new Error('useI18n must be used within I18nProvider');
    return ctx;
}

export function useT(): (key: MessageKey) => string {
    return useI18n().t;
}
