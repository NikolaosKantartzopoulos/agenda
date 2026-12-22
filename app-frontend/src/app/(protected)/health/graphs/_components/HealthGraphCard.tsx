'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';

type Props = {
    title: string;
    subtitle?: string;
    height?: number;
    empty?: boolean;
    emptyMessage?: string;
    children: ReactNode;
};

export default function HealthGraphCard({
    title,
    subtitle,
    height = 280,
    empty = false,
    emptyMessage = tr("No data in this range."),
    children,
}: Props) {
    return (
        <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, height: '100%' }}>
            <Typography variant="subtitle2" gutterBottom sx={{
                fontWeight: 600
            }}>
                {title}
            </Typography>
            {subtitle && (
                <Typography
                    variant="caption"
                    sx={{
                        color: "text.secondary",
                        display: "block",
                        mb: 1
                    }}>
                    {subtitle}
                </Typography>
            )}
            {empty ? (
                <Box
                    sx={{
                        height,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>
                        {emptyMessage}
                    </Typography>
                </Box>
            ) : (
                <Box sx={{ height }}>{children}</Box>
            )}
        </Paper>
    );
}
