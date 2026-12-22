'use client';

import * as React from 'react';
import { useMeContext } from '@/contexts/me-context';

const DEFAULT_COLOR = '#64748b';
const DEFAULT_COMMON_USER = '#9e9e9e';

function hashStringToColor(s: string, fallback = DEFAULT_COLOR) {
    if (!s) return fallback;
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    const hue = Math.abs(h) % 360;
    return `hsl(${hue} 65% 45%)`;
}

function cmp(a: string, b: string) {
    return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

/**
 * Team member colors from /auth/me/context — no finances /context fetch.
 * Use on non-finances pages (e.g. calendar) for participant chips and stripes.
 */
export function useTeamUserColors() {
    const { userContextData } = useMeContext();

    const userMetaByUsername = React.useMemo(() => {
        const out: Record<string, { displayName?: string | null; color?: string | null }> = {};

        for (const m of userContextData?.currentTeam?.teamMembers ?? []) {
            const hex = m.primaryColorHex?.trim() || null;
            out[m.username] = {
                displayName: m.displayName ?? null,
                color: hex,
            };
        }

        const current = userContextData?.currentUser;
        if (current?.username && !out[current.username]) {
            out[current.username] = {
                displayName: current.displayName ?? null,
                color: current.primaryColorHex?.trim() || null,
            };
        }

        return out;
    }, [userContextData]);

    const colorForUser = React.useCallback(
        (username?: string | null) => {
            if (!username) return DEFAULT_COMMON_USER;
            const hex = userMetaByUsername[username]?.color;
            return hex ?? hashStringToColor(username, DEFAULT_COLOR);
        },
        [userMetaByUsername]
    );

    const userStyleForMatchingLabel = React.useCallback(
        (label: string) => {
            const t = label.trim();
            if (!t) return null;
            for (const [username, meta] of Object.entries(userMetaByUsername)) {
                if (!username) continue;
                if (cmp(t, username) === 0) {
                    return { backgroundColor: colorForUser(username) };
                }
                const dn = meta.displayName?.trim();
                if (dn && cmp(t, dn) === 0) {
                    return { backgroundColor: colorForUser(username) };
                }
            }
            return null;
        },
        [userMetaByUsername, colorForUser]
    );

    return { colorForUser, userStyleForMatchingLabel };
}

export default useTeamUserColors;
