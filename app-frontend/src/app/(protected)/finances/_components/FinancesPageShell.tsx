'use client';

import * as React from 'react';
import { Box, Stack, Typography } from '@mui/material';

type Props = {
    title?: string;
    titleIcon?: React.ReactNode;
    subtitle?: string;
    hideSubtitleOnMobile?: boolean;
    actions?: React.ReactNode;
    maxWidth?: number;
    fullWidth?: boolean;
    children: React.ReactNode;
};

export default function FinancesPageShell({
    title,
    titleIcon,
    subtitle,
    hideSubtitleOnMobile = false,
    actions,
    maxWidth = 960,
    fullWidth = false,
    children,
}: Props) {
    return (
        <Box
            data-full-width-page={fullWidth || undefined}
            sx={{
                maxWidth: fullWidth ? 'none' : maxWidth,
                mx: "auto",
                px: { xs: 2, md: 3 },
                py: 2
            }}>
            {(title !== undefined || Boolean(subtitle) || Boolean(actions)) && (
                <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2.5
                    }}>
                    <Box sx={{
                        minWidth: 0
                    }}>
                        {title !== undefined && (
                            <Typography
                                variant="body1"
                                sx={{
                                    fontWeight: 700,
                                    lineHeight: 1.2,
                                    ...(titleIcon && { display: 'flex', alignItems: 'center', gap: 1 }),
                                }}>
                                {titleIcon}
                                {title}
                            </Typography>
                        )}
                        {subtitle ? (
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "text.secondary",
                                    mt: 0.5,
                                    ...(hideSubtitleOnMobile ? { display: { xs: 'none', md: 'block' } } : {})
                                }}>
                                {subtitle}
                            </Typography>
                        ) : null}
                    </Box>
                    {actions ? (
                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{
                                alignItems: "center",
                                flexShrink: 0
                            }}>
                            {actions}
                        </Stack>
                    ) : null}
                </Stack>
            )}
            {children}
        </Box>
    );
}
