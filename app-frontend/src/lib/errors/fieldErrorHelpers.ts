/** Resolve a server-side Bean Validation field error for one of several possible keys. */
export function fieldErrorFor(
    fieldErrors: Record<string, string> | undefined,
    ...keys: string[]
): string | undefined {
    if (!fieldErrors) return undefined;
    for (const key of keys) {
        const message = fieldErrors[key];
        if (message) return message;
    }
    return undefined;
}
