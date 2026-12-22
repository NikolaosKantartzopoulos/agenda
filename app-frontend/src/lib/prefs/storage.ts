export function readStoredString(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeStoredString(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // private browsing / quota — ignore
    }
}

export function readStoredJson<T>(key: string): T | null {
    const raw = readStoredString(key);
    if (raw == null) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function writeStoredJson(key: string, value: unknown): void {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // private browsing / quota — ignore
    }
}

export function readStoredBoolean(key: string): boolean | null {
    const raw = readStoredString(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return null;
}

export function writeStoredBoolean(key: string, value: boolean): void {
    writeStoredString(key, String(value));
}

export function readStoredEnum<T extends string>(
    key: string,
    allowed: readonly T[],
): T | null {
    const raw = readStoredString(key);
    if (raw != null && (allowed as readonly string[]).includes(raw)) {
        return raw as T;
    }
    return null;
}

export function writeStoredEnum<T extends string>(key: string, value: T): void {
    writeStoredString(key, value);
}
