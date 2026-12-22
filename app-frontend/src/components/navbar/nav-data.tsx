// Active-route helper for navbar links.

export function isActiveRoute(pathname: string, startsWith?: string | string[]) {
    if (!startsWith) return false;
    const arr = Array.isArray(startsWith) ? startsWith : [startsWith];
    return arr.some((p) => pathname === p || pathname.startsWith(p));
}
