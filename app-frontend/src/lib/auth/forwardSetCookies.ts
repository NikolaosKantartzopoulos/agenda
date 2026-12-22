import { NextResponse } from 'next/server';

/** Copy Set-Cookie headers from an upstream API response onto a Next response. */
export function forwardSetCookies(from: Response, to: NextResponse): void {
    const rawHeaders =
        typeof from.headers.getSetCookie === 'function'
            ? from.headers.getSetCookie()
            : from.headers.get('set-cookie')
              ? [from.headers.get('set-cookie')!]
              : [];

    for (const raw of rawHeaders) {
        to.headers.append('Set-Cookie', raw);
    }
}
