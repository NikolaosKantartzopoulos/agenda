'use client';
import { createTheme } from '@mui/material/styles';
import { COLOR_SCHEME_ATTRIBUTE } from '@/lib/colorScheme';

const tableHeaderSelector = 'body :is(th, [role="columnheader"], [role="rowheader"])';
const tableScrollSelector = 'body :where(.MuiTableContainer-root, [data-table-scroll], table, [role="table"])';

const theme = createTheme({
    cssVariables: {
        colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE,
    },
    colorSchemes: {
        light: true,
        dark: true,
    },
    zIndex: {
        mobileStepper: 10,
        fab: 20,
        speedDial: 20,
        appBar: 30,
        drawer: 40,
        modal: 50,
        snackbar: 60,
        tooltip: 70,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                // Firefox uses classic scrollbars that steal ~15px width; without a stable
                // gutter, overflow ↔ scrollbar ↔ media-query can remount the shell forever.
                html: {
                    scrollbarGutter: 'stable',
                },
                'html:has(> body > [data-main-navbar])': {
                    // Keep the viewport width stable and let the sticky navbar reach both edges.
                    scrollbarGutter: 'auto',
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                },
                '@supports (scrollbar-gutter: stable)': {
                    // The root gutter survives scroll locking, so MUI's inline compensation
                    // would reserve a second scrollbar width while an overlay is open.
                    'body:has(> .MuiModal-root)': {
                        paddingRight: '0 !important',
                    },
                },
                // Normalize text with local sx or inline sizes as well as MUI variant defaults.
                // The outlined field's hidden legend uses MUI's own size to measure the notch.
                [`body, body :where(
                    a, abbr, article, aside, b, blockquote, button, caption, code, dd, details, div, dl, dt, em,
                    figcaption, footer, form, header, i, input, label, legend, li, main, mark, nav, ol, optgroup,
                    option, p, pre, s, section, select, small, span, strong, summary, table, td, textarea, time, ul
                ):not(:where(svg *, .MuiOutlinedInput-notchedOutline *, [data-fit-text]))`]: {
                    fontSize: 'calc(var(--app-current-text-size, var(--app-text-size)) * var(--app-font-size-scale, 1)) !important',
                },
                'body :is(button, input, textarea, select, label, [role="button"], [role="menuitem"], .MuiInputBase-root, .MuiChip-root)': {
                    '--app-current-text-size': 'var(--app-text-size)',
                },
                'body :is(caption, figcaption, small, time, .MuiTypography-caption, .MuiTypography-overline, .MuiFormHelperText-root, .MuiBadge-badge, [data-small-text])': {
                    '--app-current-text-size': 'var(--app-small-text-size)',
                    fontSize: 'calc(var(--app-small-text-size) * var(--app-font-size-scale, 1)) !important',
                },
                'body :is(h1, h2, h3, h4, h5, h6, [role="heading"], .MuiTypography-subtitle1, .MuiTypography-subtitle2, .MuiCardHeader-title, .MuiDialogTitle-root, .MuiListSubheader-root)': {
                    '--app-current-text-size': 'var(--app-header-size)',
                    fontSize: 'calc(var(--app-header-size) * var(--app-font-size-scale, 1)) !important',
                },
                [tableHeaderSelector]: {
                    '--app-table-header-size': `calc(var(--app-header-size) * ${11 / 14})`,
                    '--app-current-text-size': 'var(--app-table-header-size)',
                    fontSize: 'var(--app-table-header-size) !important',
                },
                [`${tableHeaderSelector} :is(button, [role="button"], .MuiTableSortLabel-root, .MuiChip-root)`]: {
                    '--app-current-text-size': 'var(--app-table-header-size)',
                },
                [tableScrollSelector]: {
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { height: 0 },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: ({ theme }) => ({
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    ...theme.applyStyles('dark', {
                        '&.MuiButton-contained.MuiButton-colorPrimary': {
                            '--variant-containedBg': '#24577b',
                            '--variant-containedColor': '#ffffff',
                            '@media (hover: hover)': {
                                '&:hover': {
                                    '--variant-containedBg': '#2d648c',
                                },
                            },
                        },
                    }),
                }),
            },
        },
        MuiToggleButton: {
            styleOverrides: { root: { textTransform: 'none', whiteSpace: 'nowrap' } },
        },
        MuiDialog: {
            styleOverrides: {
                paper: ({ theme }) => ({
                    [theme.breakpoints.down('sm')]: {
                        '&:not(.MuiDialog-paperFullScreen)': {
                            margin: theme.spacing(2),
                            maxWidth: 'calc(100% - 32px)',
                            '&.MuiDialog-paperWidthXs': { maxWidth: 'min(444px, calc(100% - 32px))' },
                            '&.MuiDialog-paperFullWidth': { width: 'calc(100% - 32px)' },
                        },
                    },
                }),
            },
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: ({ theme }) => ({
                    overflowWrap: 'anywhere',
                    [theme.breakpoints.down('sm')]: { paddingInline: theme.spacing(2) },
                }),
            },
        },
        MuiDialogContent: {
            styleOverrides: {
                root: ({ theme }) => ({
                    overflowWrap: 'anywhere',
                    [theme.breakpoints.down('sm')]: { paddingInline: theme.spacing(2) },
                }),
            },
        },
        MuiDialogActions: {
            defaultProps: { disableSpacing: true },
            styleOverrides: {
                root: ({ theme }) => ({
                    flexWrap: 'wrap',
                    gap: theme.spacing(1),
                    padding: theme.spacing(1, 3, 2),
                    [theme.breakpoints.down('sm')]: { paddingInline: theme.spacing(2) },
                    '& > .MuiButton-root': { maxWidth: '100%' },
                }),
            },
        },
        MuiMenuItem: {
            styleOverrides: { root: { whiteSpace: 'normal', overflowWrap: 'anywhere' } },
        },
    },
    typography: {
        fontFamily: 'Arial, Helvetica, sans-serif',
    },
});

export default theme;
