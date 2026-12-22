import * as React from 'react';

export function submitFormOnCommandEnter(
    e: React.KeyboardEvent<HTMLFormElement>,
    canSubmit: boolean,
) {
    if (e.key !== 'Enter' || !e.metaKey || e.shiftKey || e.ctrlKey) return;

    e.preventDefault();
    if (canSubmit) {
        e.currentTarget.requestSubmit();
    }
}
