import { darken, getContrastRatio, lighten } from '@mui/material/styles';

/** Preserve a custom hue while keeping small text readable on an opaque surface. */
export function readableTextColor(color: string, background: string): string {
    if (getContrastRatio(color, background) >= 4.7) return color;
    const towardWhite = getContrastRatio('#fff', background) > getContrastRatio('#000', background);
    const adjust = towardWhite ? lighten : darken;
    for (let step = 1; step <= 20; step++) {
        const candidate = adjust(color, step / 20);
        if (getContrastRatio(candidate, background) >= 4.7) return candidate;
    }
    return towardWhite ? '#fff' : '#000';
}

/** For labels on arbitrary user-selected solid fills. */
export function contrastTextColor(background: string): string {
    return getContrastRatio('#fff', background) > getContrastRatio('#000', background) ? '#fff' : '#000';
}
