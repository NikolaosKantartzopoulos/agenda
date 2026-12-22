import { NextRequest, NextResponse } from 'next/server';
import { forwardSetCookies } from '@/lib/auth/forwardSetCookies';
import { resolveApiBaseFromRequest } from '@/lib/auth/resolveApiBase';
import { resolvePublicOrigin } from '@/lib/auth/resolvePublicOrigin';
import { safeNext } from '@/lib/auth/safeNext';

/**
 * Silent refresh via Route Handler (cookie writes are allowed here).
 * Used when the protected layout cannot load me/context with the current access cookie.
 */
export async function GET(req: NextRequest) {
    const next = safeNext(req.nextUrl.searchParams.get('next'));
    const cookieHeader = req.headers.get('cookie') ?? '';
    const apiBase = resolveApiBaseFromRequest(req);

    const refreshRes = await fetch(`${apiBase}/v1/auth/refresh`, {
        method: 'POST',
        headers: {
            cookie: cookieHeader,
            accept: 'application/json',
        },
        cache: 'no-store',
    });

    if (!refreshRes.ok) {
        // console.warn(`[refresh-session] upstream failed status=${refreshRes.status} next=${next}`);
        const login = new URL('/auth/login', resolvePublicOrigin(req));
        login.searchParams.set('next', next);
        return NextResponse.redirect(login);
    }

    // const setCookies =
    //     typeof refreshRes.headers.getSetCookie === 'function'
    //         ? refreshRes.headers.getSetCookie()
    //         : [];
    // if (setCookies.length === 0) {
    //     console.warn(
    //         `[refresh-session] upstream 200 but no Set-Cookie headers next=${next} — browser will keep the old refresh token`
    //     );
    // } else {
    //     console.info(`[refresh-session] ok set-cookie=${setCookies.length} next=${next}`);
    // }

    const destination = new URL(next, resolvePublicOrigin(req));
    const res = NextResponse.redirect(destination);
    forwardSetCookies(refreshRes, res);
    return res;
}
