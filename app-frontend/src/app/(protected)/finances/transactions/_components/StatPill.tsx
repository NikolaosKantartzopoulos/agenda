'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';

type Props = {
    label: string;
    value: string;
    softBg: string;     // from ratioToTone(...).soft
    solid: string;      // from ratioToTone(...).solid (for border text accent)
    minWidth?: number;
};

export default function StatPill({ label, value, softBg, solid, minWidth = 120 }: Props) {
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'baseline',
                gap: 0.75,
                px: 1,
                py: 0.5,
                borderRadius: 1,
                minWidth,
                backgroundColor: softBg,
                border: '1px solid',
                borderColor: solid,
                // keep text readable; softBg has alpha so default text color is fine
            }}
        >
            <Typography variant="caption" sx={{ opacity: 0.8 }}>{label}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{value}</Typography>
        </Box>
    );
}
