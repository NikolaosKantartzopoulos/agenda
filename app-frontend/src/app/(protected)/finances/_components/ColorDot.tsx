'use client';
import * as React from 'react';
import { Box } from '@mui/material';

export default function ColorDot({ color, size = 12, radius = 3, title }: {
    color?: string | null;
    size?: number;
    radius?: number;
    title?: string;
}) {
    return (
        <Box
            component="span"
            sx={{
                width: size,
                height: size,
                borderRadius: `${radius}px`,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: color ?? '#ccc',
                display: 'inline-block',
                flex: '0 0 auto',
            }}
            title={title}
        />
    );
}
