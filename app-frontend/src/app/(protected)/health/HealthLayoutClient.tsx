'use client';

import { Box } from '@mui/material';

import { HealthDateRangeProvider } from './_context/health-date-range-context';
import { HealthModuleQueriesProvider } from './_context/health-module-queries-context';
import HealthSubnav from './_components/HealthSubnav';
import { pageContainerSx } from '@/lib/pageLayout';

export default function HealthLayoutClient({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={pageContainerSx}>
            <HealthDateRangeProvider>
                <HealthModuleQueriesProvider>
                    <HealthSubnav />
                    {children}
                </HealthModuleQueriesProvider>
            </HealthDateRangeProvider>
        </Box>
    );
}
