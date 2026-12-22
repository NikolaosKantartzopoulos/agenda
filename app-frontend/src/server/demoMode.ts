import 'server-only';
import { readFile } from 'node:fs/promises';

export function isDemoMode(): boolean {
    return process.env.APP_DEMO_ENABLED === 'true';
}

/** These dedicated runtime values are intentionally shown on the public demo login page. */
export async function getSharedDemoLogin() {
    if (!isDemoMode()) return null;

    const username = process.env.DEMO_LOGIN_USERNAME?.trim();
    const passwordFile = process.env.DEMO_LOGIN_PASSWORD_FILE;
    const password = process.env.DEMO_LOGIN_PASSWORD ||
        (passwordFile ? await readFile(passwordFile, 'utf8') : null);

    return username && password ? { username, password } : null;
}
