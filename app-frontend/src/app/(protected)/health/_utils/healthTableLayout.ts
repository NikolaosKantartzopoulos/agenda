import type { SxProps, Theme } from '@mui/material/styles';

/** Vertical rule between column groups (weight | calories | macros | cycling). */
export const healthTableSectionDividerSx: SxProps<Theme> = {
    borderLeft: '6px solid',
    borderColor: 'divider',
};

/** Shrink-wrap numeric columns; keep horizontal scroll on narrow viewports. */
export const healthTableCompactSx: SxProps<Theme> = {
    width: 'max-content',
    maxWidth: { xs: '100%', md: 'none' },
    '& .MuiTableCell-root': {
        py: 0.35,
        px: 0.5,
        lineHeight: 1.25,
    },
    '& .MuiTableCell-head': {
        py: 0.5,
    },
    '& .MuiTableCell-alignRight': {
        width: '1%',
        whiteSpace: 'nowrap',
    },
    '& .MuiTableRow-root .MuiTableCell-root:first-of-type': {
        width: '1%',
        whiteSpace: 'nowrap',
    },
    '& .MuiTableRow-root .MuiTableCell-root:last-of-type': {
        width: '1%',
        whiteSpace: 'nowrap',
    },
    '& .MuiTableSortLabel-root': {
        gap: 0.25,
    },
};

/** Minimum table width (px) so bike-metrics columns fit without horizontal scroll. */
export function healthListTableMinWidthPx(showBikeMetrics: boolean): number {
    const sectionDividerPx = 6;
    let w = 0;
    w += 90; // date
    w += 55; // weight
    w += sectionDividerPx;
    w += 4 * 58; // consumed, burned, net, balance
    w += sectionDividerPx;
    w += 4 * 50; // fat, protein, carbs, fiber
    if (showBikeMetrics) {
        w += sectionDividerPx;
        w += 5 * 46; // z1–z5
        w += 2 * 58; // avg/max speed
        w += 2 * 54; // avg/max HR
        w += 2 * 76; // moving, total
        w += 3 * 52; // km, elevation, cal/min
    }
    w += 56; // actions (view, cog)
    return w;
}

/** HealthPageShell horizontal padding (sm breakpoint). */
const HEALTH_LIST_PAGE_PADDING_X = 32;

/** Desktop content width: fits /health list with bike metrics on, no table scroll. */
export const HEALTH_LIST_PAGE_MAX_WIDTH_PX =
    healthListTableMinWidthPx(true) + HEALTH_LIST_PAGE_PADDING_X + 32;

/** Keep wide tables scrollable within the page at any desktop width. */
export const healthTableContainerSx: SxProps<Theme> = {
    overflowX: 'auto',
    display: { xs: 'none', md: 'block' },
    width: '100%',
    '& > .MuiTable-root': { mx: 'auto' },
};

/** /health/cycling: shrink-wrap table; center in available width; scroll when wider. */
export const cyclingTableContainerSx: SxProps<Theme> = {
    overflowX: 'auto',
    width: 'max-content',
    maxWidth: '100%',
    alignSelf: 'center',
    display: { xs: 'none', md: 'block' },
};

export const cyclingRouteCellSx: SxProps<Theme> = {
    whiteSpace: 'nowrap',
    maxWidth: 'none',
};
