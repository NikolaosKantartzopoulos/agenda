import type { SxProps, Theme } from '@mui/material/styles';

import { HEALTH_LIST_PAGE_MAX_WIDTH_PX } from '@/app/(protected)/health/_utils/healthTableLayout';

/**
 * Desktop max width sized for /health logs with bike metrics (no table x-scroll).
 * Used across protected pages for a consistent layout width.
 */
export const PAGE_MAX_WIDTH = HEALTH_LIST_PAGE_MAX_WIDTH_PX;

/** Narrower home dashboard (quick-add grid). */
export const PAGE_MAX_WIDTH_HOME = 800;

export const pageContainerSx: SxProps<Theme> = {
    width: '100%',
    maxWidth: { xs: '100%', md: PAGE_MAX_WIDTH },
    mx: 'auto',
    '&:has([data-full-width-page])': { maxWidth: 'none' },
};

export const pageContainerHomeSx: SxProps<Theme> = {
    width: '100%',
    maxWidth: { xs: '100%', md: PAGE_MAX_WIDTH_HOME },
    mx: 'auto',
};

/** @deprecated Use pageContainerSx — same width everywhere now. */
export const pageContainerWideSx = pageContainerSx;
