import { translate as tr } from '@/i18n/translate';
import { normalizeRouteKey } from './routeColors';

/** URL-safe route id (UTF-8, no slashes in path). */
export function encodeRouteParam(description: string): string {
    const normalized = normalizeRouteKey(description);
    if (!normalized) throw new Error(tr("Empty route"));
    const bytes = new TextEncoder().encode(normalized);
    let binary = '';
    bytes.forEach((b) => {
        binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeRouteParam(param: string): string {
    const base64 = param.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (base64.length % 4)) % 4;
    const padded = base64 + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}

export function buildRouteDetailHref(
    description: string | null | undefined,
    routesBase = '/health/cycling/routes'
): string | null {
    const key = normalizeRouteKey(description);
    if (!key) return null;
    return `${routesBase}/${encodeRouteParam(key)}`;
}

export function buildRouteGraphsHref(description: string | null | undefined): string | null {
    const detail = buildRouteDetailHref(description);
    return detail ? `${detail}/graphs` : null;
}
