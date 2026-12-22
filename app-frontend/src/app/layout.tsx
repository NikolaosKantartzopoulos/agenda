import { translate as tr } from '@/i18n/translate';
import React from "react"; // wraps AppRouterCacheProvider + ThemeProvider
import {AppRouterCacheProvider} from '@mui/material-nextjs/v16-appRouter';
import {CssBaseline, ThemeProvider} from "@mui/material";
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import theme from "@/theme";
import AppShell from '@/components/AppShell';
import AppTypography from '@/components/AppTypography';
import { getAppLocale } from '@/i18n/locale';
import { COLOR_SCHEME_ATTRIBUTE, COLOR_SCHEME_DEFAULT_MODE, THEME_CHROME_COLORS } from '@/lib/colorScheme';
import { PREF_KEYS } from '@/lib/prefs/keys';
import {Metadata, Viewport} from "next";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Portfolio Agenda',
    get description() { return tr("Personal agenda — calendar, finances, notes, and more"); },
    applicationName: 'Portfolio Agenda',
    appleWebApp: {
        capable: true,
        title: 'Portfolio Agenda',
    },
    icons: {
        icon: [
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    },
};

export const viewport: Viewport = {
    themeColor: THEME_CHROME_COLORS.light,
    interactiveWidget: 'resizes-content',
};

export default function RootLayout({children}: { children: React.ReactNode }) {


    return (
        <html lang={getAppLocale()} suppressHydrationWarning>
        <body>
        <InitColorSchemeScript
            defaultMode={COLOR_SCHEME_DEFAULT_MODE}
            modeStorageKey={PREF_KEYS.uiColorScheme}
            attribute={COLOR_SCHEME_ATTRIBUTE}
        />

        <AppRouterCacheProvider>
                <ThemeProvider
                    theme={theme}
                    defaultMode={COLOR_SCHEME_DEFAULT_MODE}
                    modeStorageKey={PREF_KEYS.uiColorScheme}
                    forceThemeRerender
                    disableTransitionOnChange
                >
                    <CssBaseline/>
                    <AppTypography />
                    <AppShell>
                        {children}
                    </AppShell>
                </ThemeProvider>
        </AppRouterCacheProvider>
        </body>
        </html>
    );
}
