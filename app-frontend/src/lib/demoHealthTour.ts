export const HEALTH_GRAPHS_HREF = '/health/graphs';

/** Daily log list and per-day views — not cycling, graphs, settings, or create. */
export function isHealthLogsRoute(pathname: string): boolean {
    if (pathname === '/health') return true;
    if (!pathname.startsWith('/health/')) return false;
    return (
        !pathname.startsWith('/health/cycling')
        && !pathname.startsWith('/health/graphs')
        && !pathname.startsWith('/health/settings')
        && !pathname.startsWith('/health/create')
        && !pathname.startsWith('/health/new')
    );
}
