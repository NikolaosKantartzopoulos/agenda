import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { buildLoginRedirectUrl } from '@/lib/auth/resolvePublicOrigin';

const PUBLIC_PREFIXES = [
    '/auth',
    '/docs',
    '/_next',
    '/favicon',
    '/assets',
    '/api',
    '/manifest.webmanifest',
    '/manifest.json',
    '/sw.js',
    '/icon-192.png',
    '/icon-512.png',
    '/icon-192-padding.png',
    '/icon-512-padding.png',
];

/**
 * Gate only: require some auth cookie. Do not rotate refresh tokens here.
 * Edge `fetch` often cannot expose upstream Set-Cookie, so a successful rotate would
 * revoke the presented token while the browser kept the old cookie.
 * Silent refresh lives in `/api/auth/refresh-session` (Node) and `apiFetch`.
 */
export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
        return NextResponse.next();
    }

    const access = req.cookies.get('access_token')?.value;
    const hasRefresh = req.cookies.has('refresh_token');

    if (!access && !hasRefresh) {
        return NextResponse.redirect(buildLoginRedirectUrl(req, pathname));
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-pathname', pathname + req.nextUrl.search);

    // if (hasRefresh && (!access || isAccessTokenExpired(access))) {
    //     console.info(
    //         `[auth-proxy] access missing/expired path=${pathname} — refresh-session/apiFetch will rotate`
    //     );
    // }

    return NextResponse.next({
        request: { headers: requestHeaders },
    });
}

export const config = {
    matcher: ['/((?!_next|assets|favicon.ico|sw.js|manifest.webmanifest|manifest.json|icon-192.png|icon-512.png|icon-192-padding.png|icon-512-padding.png).*)'],
};
