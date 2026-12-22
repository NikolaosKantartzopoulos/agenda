/** Best-effort JWT exp check (no signature verification — routing hint only). */
export function isAccessTokenExpired(token: string | undefined): boolean {
    if (!token) return true;
    try {
        const payload = token.split('.')[1];
        if (!payload) return true;
        const padded = payload.replace(/-/g, '+').replace(/_/g, '/');
        const json = JSON.parse(atob(padded)) as { exp?: number };
        return typeof json.exp !== 'number' || json.exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}
