'use client';

import { Box } from '@mui/material';

type Props = { color?: string | null };

export default function YearlyBudgetColorSwatch({ color }: Props) {
    const sx = {
        width: 12,
        height: 12,
        borderRadius: '3px',
        border: '1px solid',
        borderColor: 'divider',
        flex: '0 0 auto' as const,
        bgcolor: color ?? 'transparent',
    };
    return <Box sx={sx} />;
}
