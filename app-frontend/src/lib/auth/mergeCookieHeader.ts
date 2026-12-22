/** Parse `name=value` from the first segment of a Set-Cookie header. */
function parseSetCookiePair(raw: string): { name: string; value: string } | null {
    const first = raw.split(';')[0]?.trim();
    if (!first) return null;
    const eq = first.indexOf('=');
    if (eq <= 0) return null;
    return { name: first.slice(0, eq), value: first.slice(eq + 1) };
}

/**
 * Merge Set-Cookie headers from a refresh response into an existing Cookie header
 * so downstream Server Components see updated tokens on the same request.
 */
export function mergeCookieHeader(existing: string, refreshResponse: Response): string {
    const map = new Map<string, string>();

    for (const part of existing.split(';').map((p) => p.trim()).filter(Boolean)) {
        const eq = part.indexOf('=');
        if (eq > 0) map.set(part.slice(0, eq), part.slice(eq + 1));
    }

    const setCookies =
        typeof refreshResponse.headers.getSetCookie === 'function'
            ? refreshResponse.headers.getSetCookie()
            : refreshResponse.headers.get('set-cookie')
              ? [refreshResponse.headers.get('set-cookie')!]
              : [];

    for (const raw of setCookies) {
        const parsed = parseSetCookiePair(raw);
        if (!parsed) continue;
        if (parsed.value === '') {
            map.delete(parsed.name);
        } else {
            map.set(parsed.name, parsed.value);
        }
    }

    return Array.from(map.entries())
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
}
