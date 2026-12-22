'use client';

import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import { cellSx, type CellStyle } from '../_utils/healthColors';

type StatCardProps = {
    label: string;
    value: string;
    /** Grid cards fill their cells; flex cards keep their contents on one line. */
    layout?: 'flex' | 'grid';
    /** Table-style coloring for average / comparative metrics. */
    colorStyle?: CellStyle;
};

export function HealthStatCard({ label, value, layout = 'flex', colorStyle }: StatCardProps) {
    const colored = colorStyle != null;
    const textSx = colored ? { color: 'inherit' } : undefined;

    return (
        <Paper
            variant="outlined"
            sx={{
                px: layout === 'grid' ? { xs: 1, md: 1.25 } : { xs: 0.75, md: 1.25 },
                py: layout === 'grid' ? { xs: 1, md: 1.5 } : { xs: 0.75, md: 1.5 },
                height: layout === 'grid' ? '100%' : undefined,
                ...(colored ? cellSx(colorStyle) : {}),
                ...(layout === 'flex'
                    ? { minWidth: 0, maxWidth: '100%', flex: '1 1 max-content' }
                    : { minWidth: 0, width: '100%' }),
            }}
        >
            <Typography
                variant="caption"
                title={layout === 'flex' ? label : undefined}
                sx={{
                    display: "block",
                    lineHeight: 1.2,
                    ...(layout === 'flex'
                        ? { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
                        : { overflowWrap: 'anywhere' }),

                    ...(colored
                        ? { ...textSx, opacity: 0.9 }
                        : { color: 'text.secondary' })
                }}>
                {label}
            </Typography>
            <Typography
                variant="body1"
                sx={{
                    fontWeight: 600,
                    lineHeight: 1.25,
                    ...textSx,
                    ...(layout === 'grid'
                        ? { whiteSpace: 'normal', wordBreak: 'break-word' }
                        : {
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                          }),
                }}
            >
                {value}
            </Typography>
        </Paper>
    );
}

export function HealthStatsRow({ children }: { children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: { xs: 0.5, md: 1.5 },
                width: '100%',
            }}
        >
            {children}
        </Box>
    );
}

type StatsGridColumns = {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
};

function gridRepeat(count: number): string {
    return `repeat(${count}, minmax(0, 1fr))`;
}

/** Multi-row stat cards (route detail and other wide dashboards). */
export function HealthStatsGrid({
    children,
    columns = { xs: 2, sm: 3, md: 4 },
}: {
    children: ReactNode;
    columns?: StatsGridColumns;
}) {
    return (
        <Box
            sx={{
                display: 'grid',
                width: '100%',
                gap: 1.5,
                gridTemplateColumns: {
                    ...(columns.xs != null ? { xs: gridRepeat(columns.xs) } : {}),
                    ...(columns.sm != null ? { sm: gridRepeat(columns.sm) } : {}),
                    ...(columns.md != null ? { md: gridRepeat(columns.md) } : {}),
                    ...(columns.lg != null ? { lg: gridRepeat(columns.lg) } : {}),
                },
            }}
        >
            {children}
        </Box>
    );
}
