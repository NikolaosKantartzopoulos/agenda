'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';

export default function HeaderBarSimple({
                                            title,
                                            right,
                                        }: {
    title: string;
    right?: React.ReactNode;
}) {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1
            }}>
            <Typography component="h1" variant="body1" sx={{
                fontWeight: 700
            }}>{title}</Typography>
            {right ? <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1
                }}>{right}</Box> : null}
        </Box>
    );
}
