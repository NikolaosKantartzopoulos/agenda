'use client';

import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import { HEALTH_TOOLBAR_CONTROL_HEIGHT } from '../_utils/healthToolbarSx';

type Props = {
    title: string;
    actions?: ReactNode;
    trailing?: ReactNode;
    filter: ReactNode;
};

/** Compact header: title + filter on one row (md+); filter wraps presets + dates. */
export default function HealthListToolbar({ title, actions, trailing, filter }: Props) {
    return (
        <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 0.75, md: 1 }}
            useFlexGap
            sx={{
                alignItems: { xs: 'stretch', md: 'center' },
                width: '100%',
                overflow: 'visible',
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{
                    alignItems: 'center',
                    flexShrink: 0,
                    flexWrap: 'wrap',
                    minWidth: 0,
                    minHeight: HEALTH_TOOLBAR_CONTROL_HEIGHT,
                    overflow: 'visible',
                }}
            >
                <Typography
                    variant="body1"
                    component="h1"
                    sx={{ overflowWrap: 'anywhere' }}
                >
                    {title}
                </Typography>
                {actions}
            </Stack>
            <Box sx={{ flex: 1, minWidth: 0, overflow: 'visible' }}>{filter}</Box>
            {trailing ? (
                <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', overflow: 'visible' }}>
                    {trailing}
                </Box>
            ) : null}
        </Stack>
    );
}
