'use client';

import { Box } from '@mui/material';

/** Rainbow stops red → purple; position maps across this list. */
const RAINBOW = [
    '#e53935', // red
    '#fb8c00', // orange
    '#fdd835', // yellow
    '#43a047', // green
    '#1e88e5', // blue
    '#5e35b1', // indigo
    '#8e24aa', // purple
] as const;

function hexToRgb(hex: string): [number, number, number] {
    const h = hex.replace('#', '');
    return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16),
    ];
}

function rgbToHex(r: number, g: number, b: number): string {
    const to = (n: number) => Math.round(n).toString(16).padStart(2, '0');
    return `#${to(r)}${to(g)}${to(b)}`;
}

/** Interpolate along RAINBOW by t ∈ [0, 1] (0 = red, 1 = purple). */
function rainbowAt(t: number): string {
    const clamped = Math.min(1, Math.max(0, t));
    const last = RAINBOW.length - 1;
    const scaled = clamped * last;
    const i = Math.floor(scaled);
    if (i >= last) return RAINBOW[last];
    const local = scaled - i;
    const [r1, g1, b1] = hexToRgb(RAINBOW[i]);
    const [r2, g2, b2] = hexToRgb(RAINBOW[i + 1]);
    return rgbToHex(
        r1 + (r2 - r1) * local,
        g1 + (g2 - g1) * local,
        b1 + (b2 - b1) * local
    );
}

type ShoppingCategoryDividerProps = {
    /** 0-based index among dividers (0 = topmost). */
    index: number;
    /** Total number of dividers (visibleCategories.length - 1). */
    total: number;
};

/**
 * 8px strip colored by list position: top dividers redder, bottom purpler.
 * Soft fade toward the bottom edge of the strip.
 */
export function ShoppingCategoryDivider({ index, total }: ShoppingCategoryDividerProps) {
    const t = total <= 1 ? 0 : index / (total - 1);
    const color = rainbowAt(t);

    return (
        <Box
            aria-hidden
            sx={{
                my: 1,
                height: 8,
                width: '100%',
                borderRadius: 0.5,
                backgroundColor: color,
                WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
                maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
            }}
        />
    );
}
