'use client';

import type { ComponentProps, ReactNode } from 'react';
import { Stack } from '@mui/material';

import RouteDetailHero from './RouteDetailHero';

type Props = Omit<ComponentProps<typeof RouteDetailHero>, 'aggregateBesideTitleOnMobile'> & {
    summary: ReactNode;
    history: ReactNode;
};

export default function RouteDetailLayout({ summary, history, ...heroProps }: Props) {
    return (
        <Stack spacing={2.5} sx={{ width: '100%' }}>
            <RouteDetailHero {...heroProps} aggregateBesideTitleOnMobile />
            {summary}
            {history}
        </Stack>
    );
}
