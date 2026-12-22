'use client';

import React from 'react';

type Props = {
    displayName?: string | null;
    username: string;
    size?: number;              // default 42
    primaryColorHex?: string | null;
    secondaryColorHex?: string | null;
    square?: boolean;           // circle vs rounded square
};

export default function UserAvatar({
                                       displayName,
                                       username,
                                       size = 42,
                                       primaryColorHex,
                                       secondaryColorHex,
                                       square = false,
                                   }: Props) {
    const initials =
        displayName?.[0]?.toUpperCase() ?? username?.[0]?.toUpperCase() ?? '?';

    return (
        <div
            aria-hidden
            style={{
                width: size,
                height: size,
                borderRadius: square ? 8 : '50%',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: size * 0.45,
                color: secondaryColorHex ?? 'var(--color-text)',
                background: primaryColorHex ?? 'var(--color-submenu-bg)',
            }}
        >
            {initials}
        </div>
    );
}
