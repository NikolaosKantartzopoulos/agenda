// Map projected/expected ratio to a smooth hue from green→yellow→red.
// r < 1:  green (130°) → yellow (55°)
// r ≥ 1:  yellow (55°) → red (5°) as r approaches maxOver (default 2.0)

export type RatioTone = { solid: string; soft: string };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function ratioToHue(r: number, maxOver = 2): number {
    if (!Number.isFinite(r) || r <= 0) return 130; // green fallback
    if (r < 1) {
        const t = clamp(r, 0, 1);
        return lerp(130, 55, t);         // green -> yellow
    }
    const t2 = clamp((r - 1) / (maxOver - 1), 0, 1);
    return lerp(55, 5, t2);            // yellow -> red
}

export function hsl(h: number, s = 80, l = 45) {
    return `hsl(${Math.round(h)}, ${s}%, ${l}%)`;
}
export function hsla(h: number, s = 80, l = 45, a = 1) {
    return `hsla(${Math.round(h)}, ${s}%, ${l}%, ${a})`;
}

/** Main API: soft pastel bg + vivid border for the ratio */
export function ratioToTone(ratio: number | null | undefined): RatioTone {
    if (ratio == null || !Number.isFinite(ratio)) {
        // neutral greys if ratio is unknown
        return { solid: 'hsl(210, 12%, 42%)', soft: 'hsla(210, 12%, 50%, 0.28)' };
    }
    const h = ratioToHue(ratio);
    return {
        solid: hsl(h, 82, 40),       // line/border
        soft:  hsla(h, 88, 52, 0.30) // tinted bg — visible but still behind text
    };
}
