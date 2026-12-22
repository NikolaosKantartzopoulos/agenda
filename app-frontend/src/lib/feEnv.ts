/** Server-side backend base for requests routed through Next.js. */
export function resolveBackendApiUrl(): string {
    return (
        process.env.INTERNAL_API_BASE_URL ??
        process.env.API_BASE_URL ??
        'http://localhost:31311/api'
    ).replace(/\/$/, '');
}

export function resolveFeEnv() {
    const nextPublicApiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api').replace(/\/$/, '');
    const rewrite = process.env.API_REWRITE_DESTINATION ??
        (nextPublicApiBaseUrl === '/api' ? resolveBackendApiUrl() : undefined);

    return {
        nextPublicApiBaseUrl,
        apiRewriteDestination: rewrite?.replace(/\/$/, ''),
    };
}
