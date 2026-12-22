import type { CellStyle } from '../../_utils/healthColors';
import { HEALTH_CELL } from '../../_utils/healthColors';

/** Distinct pastel backgrounds for recurring route descriptions. */
const ROUTE_PALETTE = [
    '#e3f2fd',
    '#f3e5f5',
    '#fff9c4',
    '#ffe0b2',
    '#c8e6c9',
    '#b2dfdb',
    '#d1c4e9',
    '#ffccbc',
    '#f8bbd0',
    '#d7ccc8',
    '#cfd8dc',
    '#b3e5fc',
] as const;

function routeColorFromIndex(idx: number): string {
    if (idx < ROUTE_PALETTE.length) return ROUTE_PALETTE[idx];
    const hue = (idx * 137.508) % 360;
    return `hsl(${hue}, 52%, 88%)`;
}

export function normalizeRouteKey(description: string | null | undefined): string | null {
    if (description == null) return null;
    const trimmed = description.trim();
    return trimmed.length > 0 ? trimmed : null;
}

/** Stable lowercase key for color lookup (case-insensitive routes). */
export function routeColorKey(description: string | null | undefined): string | null {
    const key = normalizeRouteKey(description);
    return key ? key.toLowerCase() : null;
}

/** Same route if normalized descriptions match (case-insensitive). */
export function routesMatch(
    a: string | null | undefined,
    b: string | null | undefined
): boolean {
    const ka = routeColorKey(a);
    const kb = routeColorKey(b);
    return ka != null && kb != null && ka === kb;
}

/**
 * Assign each distinct route in the dataset its own palette index (no hash collisions).
 * Keys are lowercase; sort order is stable across reloads.
 */
export function buildRouteColorIndexMap(
    descriptions: Iterable<string | null | undefined>
): Map<string, number> {
    const keys = new Set<string>();
    for (const d of descriptions) {
        const k = routeColorKey(d);
        if (k) keys.add(k);
    }
    const sorted = [...keys].sort((a, b) => a.localeCompare(b, 'el'));
    const map = new Map<string, number>();
    sorted.forEach((k, i) => map.set(k, i));
    return map;
}

export function routeDescriptionCellStyle(
    description: string | null | undefined,
    routeColorIndexMap?: Map<string, number>
): CellStyle {
    const key = routeColorKey(description);
    if (!key) return HEALTH_CELL.neutral;
    const idx = routeColorIndexMap?.get(key) ?? 0;
    return {
        bgcolor: routeColorFromIndex(idx),
        color: '#212121',
    };
}
