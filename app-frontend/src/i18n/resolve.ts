import type { MessageKey } from './messages/en';

export function resolveMessage(
    messages: Record<string, unknown>,
    key: MessageKey,
): string | undefined {
    let cur: unknown = messages;
    for (const part of key.split('.')) {
        if (cur == null || typeof cur !== 'object') return undefined;
        cur = (cur as Record<string, unknown>)[part];
    }
    return typeof cur === 'string' ? cur : undefined;
}
