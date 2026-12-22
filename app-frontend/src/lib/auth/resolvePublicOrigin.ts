import type { NextRequest } from 'next/server';
import { normalizeBrowserHost, normalizeBrowserOrigin } from '@/lib/normalizeBrowserHost';

/** Browser-facing origin — preserve the host and port forwarded by the local proxy. */
export function resolvePublicOrigin(req: NextRequest): string {
    const proto = req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol.replace(':', '');
    const host = normalizeBrowserHost(req.headers.get('x-forwarded-host') ?? req.headers.get('host'), {
        proto,
    });

    if (host) {
        return `${proto}://${host}`;
    }

    if (req.nextUrl.hostname === '0.0.0.0') {
        return `${proto}://localhost`;
    }

    return normalizeBrowserOrigin(req.nextUrl.origin);
}

export function buildLoginRedirectUrl(req: NextRequest, pathname: string): URL {
    const url = new URL('/auth/login', resolvePublicOrigin(req));
    url.searchParams.set('next', pathname + req.nextUrl.search);
    return url;
}
