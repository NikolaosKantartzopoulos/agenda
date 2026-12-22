/** True when fetch was cancelled via AbortController (React Strict Mode, navigation, deps change). */
export function isAbortError(e: unknown): boolean {
    if (e instanceof DOMException && e.name === 'AbortError') return true;
    if (e instanceof Error) {
        if (e.name === 'AbortError') return true;
        if (/aborted/i.test(e.message)) return true;
    }
    return false;
}
