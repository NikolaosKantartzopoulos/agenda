/** DOM attribute ThemeProvider / InitColorSchemeScript use — not `prefers-color-scheme`. */
export const COLOR_SCHEME_ATTRIBUTE = 'data-mui-color-scheme';

/** First visit and leftover `system` storage — never follow the device theme. */
export const COLOR_SCHEME_DEFAULT_MODE = 'light' as const;

export const THEME_CHROME_COLORS = {
    light: '#ffffff',
    dark: '#121212',
} as const;
