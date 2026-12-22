import type { NextRequest } from 'next/server';
import { resolveBackendApiUrl } from '@/lib/feEnv';
import { normalizeBrowserHost, normalizeBrowserOrigin } from '@/lib/normalizeBrowserHost';

/** Resolve the backend API base for server/proxy fetches. */
export function resolveApiBase(_requestUrl?: string): string {
    const internal = process.env.API_BASE_URL ?? process.env.INTERNAL_API_BASE_URL;
    if (internal) return internal.replace(/\/$/, '');

    const pub = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api';
    if (pub.startsWith('http')) return pub.replace(/\/$/, '');

    return resolveBackendApiUrl();
}

/** Resolve API base using incoming request host headers (for Server Components). */
export async function resolveApiBaseFromHeaders(): Promise<string> {
    const { headers } = await import('next/headers');
    const h = await headers();
    const proto = h.get('x-forwarded-proto') ?? 'http';
    const host = normalizeBrowserHost(h.get('x-forwarded-host') ?? h.get('host'), { proto });
    if (host) {
        return resolveApiBase(`${proto}://${host}`);
    }
    return resolveApiBase();
}

/** Proxy / route handlers — prefer forwarded headers over req.url (Docker HOSTNAME=0.0.0.0). */
export function resolveApiBaseFromRequest(req: NextRequest): string {
    const proto = req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol.replace(':', '');
    const host = normalizeBrowserHost(req.headers.get('x-forwarded-host') ?? req.headers.get('host'), { proto });
    if (host) {
        return resolveApiBase(`${proto}://${host}`);
    }
    return resolveApiBase(normalizeBrowserOrigin(req.nextUrl.origin));
}
