/** Returns a same-origin relative path safe for post-login redirects. */
export function safeNext(next: string | null | undefined, fallback = '/'): string {
    if (!next) return fallback;
    if (!next.startsWith('/') || next.startsWith('//')) return fallback;
    return next;
}
