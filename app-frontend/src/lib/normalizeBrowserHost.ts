export type NormalizeBrowserHostOptions = {
    /** x-forwarded-proto from the edge proxy (e.g. cloudflared). */
    proto?: string | null;
};

function splitHostAndPort(host: string): { hostname: string; port: string | null } {
    const i = host.lastIndexOf(':');
    if (i === -1) return { hostname: host, port: null };
    const maybePort = host.slice(i + 1);
    if (!/^\d+$/.test(maybePort)) return { hostname: host, port: null };
    return { hostname: host.slice(0, i), port: maybePort };
}

function isLocalHostname(hostname: string): boolean {
    return (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname.startsWith('192.168.') ||
        hostname.startsWith('10.') ||
        hostname.endsWith('.local')
    );
}

/** Browsers cannot navigate to 0.0.0.0; strip internal ports for public hostnames. */
export function normalizeBrowserHost(
    host: string | null | undefined,
    options?: NormalizeBrowserHostOptions,
): string | null {
    if (!host) return null;

    let value = host;
    if (value.toLowerCase().startsWith('0.0.0.0')) {
        value = value.replace(/^0\.0\.0\.0/i, 'localhost');
    }

    const { hostname, port } = splitHostAndPort(value);
    if (!port) return hostname;

    if (isLocalHostname(hostname)) {
        return `${hostname}:${port}`;
    }

    const proto = options?.proto?.toLowerCase();
    if (proto === 'https' && port !== '443') {
        return hostname;
    }
    if (proto === 'http' && port === '80') {
        return hostname;
    }

    return `${hostname}:${port}`;
}

/** Apply a normalized host (optionally with port) onto a URL, clearing stale ports. */
export function applyNormalizedHostToUrl(url: URL, host: string): void {
    const { hostname, port } = splitHostAndPort(host);
    url.hostname = hostname;
    url.port = port ?? '';
}

export function normalizeBrowserOrigin(origin: string): string {
    try {
        const url = new URL(origin);
        if (url.hostname === '0.0.0.0') {
            url.hostname = 'localhost';
        }
        return url.toString().replace(/\/$/, '');
    } catch {
        return origin;
    }
}
