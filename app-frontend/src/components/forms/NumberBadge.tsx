'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box } from '@mui/material';

type Props = {
    /** Number to display inside the badge */
    n: number;
    /** Background color; if omitted, it uses a subtle themed background */
    color?: string | null;
    /** Slightly dim when there is no active selection */
    dimIfEmpty?: boolean;
    /** Optional size tweak */
    size?: 'sm' | 'md';
};

export default function NumberBadge({
                                        n,
                                        color,
                                        dimIfEmpty = false,
                                        size = 'md',
                                    }: Props) {
    return (
        <Box
            data-small-text
            aria-label={tr("step {0}", [n])}
            sx={(theme) => {
                const isColored = Boolean(color);
                const height = size === 'sm' ? 18 : 20;
                const minWidth = size === 'sm' ? 18 : 20;
                const px = size === 'sm' ? 0.5 : 0.75;

                const bg = isColored ? (color as string) : theme.palette.action.selected;
                const fg = isColored
                    ? theme.palette.getContrastText(bg)
                    : theme.palette.text.secondary;

                return {
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: height,
                    minWidth,
                    px,
                    borderRadius: '999px',
                    fontWeight: 700,
                    lineHeight: 1,
                    bgcolor: bg,
                    color: fg,
                    border: '1px solid',
                    borderColor: isColored ? 'transparent' : theme.palette.divider,
                    opacity: dimIfEmpty ? 0.65 : 1,
                    userSelect: 'none',
                };
            }}
        >
            {n}
        </Box>
    );
}
