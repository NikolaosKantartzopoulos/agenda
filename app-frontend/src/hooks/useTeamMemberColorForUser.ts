'use client';

import * as React from 'react';
import { useMeContext } from '@/contexts/me-context';

const DEFAULT_COMMON_USER = '#9e9e9e';
const DEFAULT_COLOR = '#64748b';

function hashStringToColor(s: string, fallback = DEFAULT_COLOR) {
    if (!s) return fallback;
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    const hue = Math.abs(h) % 360;
    return `hsl(${hue} 65% 45%)`;
}

/** Resolve participant chip colors from MeContext team members (no finances context fetch). */
export function useTeamMemberColorForUser() {
    const { userContextData } = useMeContext();
    const colorByUsername = React.useMemo(() => {
        const map = new Map<string, string>();
        for (const member of userContextData?.currentTeam?.teamMembers ?? []) {
            if (member.primaryColorHex) {
                map.set(member.username, member.primaryColorHex);
            }
        }
        return map;
    }, [userContextData?.currentTeam?.teamMembers]);

    return React.useCallback(
        (username?: string | null) => {
            if (!username) return DEFAULT_COMMON_USER;
            return colorByUsername.get(username) ?? hashStringToColor(username, DEFAULT_COLOR);
        },
        [colorByUsername]
    );
}
