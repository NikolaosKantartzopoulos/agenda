'use client';

import { Box } from '@mui/material';
import type { ReactNode } from 'react';

import { pageContainerSx, pageContainerWideSx } from '@/lib/pageLayout';

type Props = {
    children: ReactNode;
    /** Use for health, calendar, and other wide data views. */
    wide?: boolean;
};

export default function PageContainer({ children, wide = false }: Props) {
    return <Box sx={wide ? pageContainerWideSx : pageContainerSx}>{children}</Box>;
}
