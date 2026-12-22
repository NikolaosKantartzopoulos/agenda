'use client';

import type { ReactNode } from 'react';
import { Button, LinearProgress, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/navigation';

import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import {
    healthRoutesByTimeLabels,
    healthRunningRoutesByTimeLabels,
    routesByTimeSubtitle,
    runningRoutesByTimeSubtitle,
} from '../_utils/healthUiLabels';
import HealthDateRangeFilter from './HealthDateRangeFilter';
import HealthPageShell from './HealthPageShell';
import RouteAggregateModeToggle from './RouteAggregateModeToggle';
import RouteRideCountFilter, { type MinRideCountFilter } from './RouteRideCountFilter';

type Props = {
    activity: 'cycling' | 'running';
    from: string;
    to: string;
    onFromChange: (value: string) => void;
    onToChange: (value: string) => void;
    minRideCount: MinRideCountFilter;
    onMinRideCountChange: (value: MinRideCountFilter) => void;
    aggregateMode: RouteAggregateMode;
    onAggregateModeChange: (mode: RouteAggregateMode) => void;
    refreshing: boolean;
    children: ReactNode;
};

export default function RoutesByTimeLayout({
    activity,
    from,
    to,
    onFromChange,
    onToChange,
    minRideCount,
    onMinRideCountChange,
    aggregateMode,
    onAggregateModeChange,
    refreshing,
    children,
}: Props) {
    const router = useRouter();
    const [labels, subtitle] = activity === 'cycling'
        ? [healthRoutesByTimeLabels, routesByTimeSubtitle]
        : [healthRunningRoutesByTimeLabels, runningRoutesByTimeSubtitle];

    return (
        <HealthPageShell>
            {refreshing && <LinearProgress />}
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => router.push(`/health/${activity}`)}
                size="small"
                sx={{ alignSelf: 'flex-start', mb: 0.5 }}
            >
                {labels.backToCycling}
            </Button>
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                useFlexGap
                sx={{
                    alignItems: { md: 'center' },
                    justifyContent: { md: 'space-between' },
                    flexWrap: { md: 'wrap' },
                    gap: { xs: 0.75, md: 2 },
                }}
            >
                <Typography component="h1" sx={{ display: { xs: 'none', md: 'block' } }}>
                    {labels.pageTitle}
                </Typography>
                <HealthDateRangeFilter
                    from={from}
                    to={to}
                    onFromChange={onFromChange}
                    onToChange={onToChange}
                    sx={{ display: { md: 'contents' } }}
                />
                <Stack
                    direction="row"
                    useFlexGap
                    sx={{
                        display: { md: 'contents' },
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                    }}
                >
                    <RouteRideCountFilter value={minRideCount} onChange={onMinRideCountChange} />
                    <RouteAggregateModeToggle value={aggregateMode} onChange={onAggregateModeChange} />
                </Stack>
            </Stack>
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    mt: -0.5
                }}>
                {subtitle(aggregateMode)}
            </Typography>
            {children}
        </HealthPageShell>
    );
}
