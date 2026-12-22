'use client';

import * as React from 'react';
import { Box, Stack, Typography } from '@mui/material';

export const setupFontSx = {
    fontFamily: 'Arial, Helvetica, sans-serif',
    '& .MuiTypography-root, & .MuiButtonBase-root, & .MuiInputBase-root': { fontFamily: 'inherit' },
};

export default function FinancesSetupPage({
    title,
    subtitle,
    actions,
    children,
    maxWidth = 1180,
}: {
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    maxWidth?: number;
}) {
    return (
        <Box sx={{ ...setupFontSx, maxWidth, mx: 'auto', px: { xs: 2, md: 3 }, pb: 5, pt: 3 }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 3 }}
            >
                <Box>
                    <Typography
                        component="h1"
                        sx={{
                            fontSize: { xs: '1.5rem', md: '1.8rem' },
                            fontWeight: 750,
                            letterSpacing: '-0.035em',
                            lineHeight: 1.2,
                        }}
                    >
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography
                            sx={{
                                mt: 1,
                                color: 'text.secondary',
                                fontSize: '0.875rem',
                                maxWidth: 620,
                                lineHeight: 1.6,
                            }}
                        >
                            {subtitle}
                        </Typography>
                    )}
                </Box>
                {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
            </Stack>
            {children}
        </Box>
    );
}
