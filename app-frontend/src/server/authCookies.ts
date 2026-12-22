import { cookies } from 'next/headers';

/** Build a Cookie request header from the incoming request store (read-only). */
export async function buildCookieHeader(): Promise<string> {
    const store = await cookies();
    return store
        .getAll()
        .map(({ name, value }) => `${name}=${value}`)
        .join('; ');
}
