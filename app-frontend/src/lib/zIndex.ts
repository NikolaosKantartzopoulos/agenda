import type { Theme } from '@mui/material/styles';

/**
 * Global overlay order lives in `theme.ts` (`zIndex.*`, step 10).
 * Locals below are for stacking inside one parent (table, card, nav anchor).
 */

/** Default layer inside an isolated stacking context. */
export const Z_LOCAL_BASE = 0;

/** Raised control on a card, list row, or anchored badge. */
export const Z_LOCAL_RAISED = 10;

/** Sticky table body cell (first column). */
export const Z_LOCAL_STICKY = 10;

/** Sticky table header cell — above body sticky cells in the same table. */
export const Z_LOCAL_STICKY_HEADER = 20;

/** Demo controls sit above page content and below dialogs. */
export function zDemoTourTrigger(theme: Theme): number {
    return theme.zIndex.fab;
}

export const Z_DEMO_TOUR_BADGE = Z_LOCAL_RAISED;
