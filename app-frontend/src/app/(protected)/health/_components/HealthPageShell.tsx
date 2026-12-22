'use client';

import { Box, Stack } from '@mui/material';
import type { ReactNode } from 'react';

type Props = {
    children: ReactNode;
};

export default function HealthPageShell({ children }: Props) {
    return (
        <Box
            sx={{
                px: { xs: 1, sm: 2 },
                py: { xs: 1.5, sm: 2 },
                width: '100%',
            }}
        >
            <Stack spacing={{ xs: 1.5, md: 1.5 }}>{children}</Stack>
        </Box>
    );
}
