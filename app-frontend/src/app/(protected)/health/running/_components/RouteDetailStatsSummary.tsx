'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Typography } from '@mui/material';

import type { RouteDetailStats } from '../_utils/routeStats';
import {
    formatSecSpanCenter,
    formatSecSpanMinMax,
    formatSpanCenter,
    formatSpanMinMax,
} from '../_utils/routeStats';
import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import { perRideSectionTitle } from '../_utils/routeAggregateMode';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { formatTotalSeconds } from '../_utils/cyclingHelpers';
import {
    healthRunningRouteStatLabels,
    routeStatAvgHrSpan,
    routeStatAvgSpeedSpan,
    routeStatCalMinSpan,
    routeStatDistanceSpan,
    routeStatElevationSpan,
    routeStatKcalSpan,
    routeStatMaxHrSpan,
    routeStatMaxSpeedSpan,
    routeStatMovingSpan,
    routeStatTotalTimeSpan,
} from '../../_utils/healthUiLabels';
import { HealthStatsGrid } from '../../_components/HealthStatSummary';
import { routeSectionPaperSx } from '../_utils/routeDetailLayout';
import RouteStatCard from './RouteStatCard';

type Props = {
    stats: RouteDetailStats;
    aggregateMode: RouteAggregateMode;
};

function dateRangeValue(first: string | null, last: string | null): string {
    if (!first || !last) return '—';
    if (first === last) return formatDisplayDate(first);
    return `${formatDisplayDate(first)} – ${formatDisplayDate(last)}`;
}

export default function RouteDetailStatsSummary({ stats, aggregateMode }: Props) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>
            <Box sx={routeSectionPaperSx}>
                <Typography
                    variant="subtitle2"
                    sx={[
                        { mb: 1.5, fontWeight: 700, color: 'primary.dark' },
                        (theme) => theme.applyStyles('dark', { color: 'primary.main' }),
                    ]}
                >

                    {tr("Totals")}
                </Typography>
                <HealthStatsGrid>
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.rides}
                        value={String(stats.rideCount)}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.dateRange}
                        value={dateRangeValue(stats.firstDate, stats.lastDate)}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.totalKm}
                        value={stats.totalDistanceKm.toFixed(2)}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.totalElevation}
                        value={`${stats.totalElevation} m`}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.totalKcal}
                        value={String(stats.totalCaloriesBurned)}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.totalMoving}
                        value={formatTotalSeconds(stats.totalMovingSec)}
                    />
                    <RouteStatCard
                        variant="summary"
                        label={healthRunningRouteStatLabels.totalTime}
                        value={formatTotalSeconds(stats.totalRideSec)}
                    />
                </HealthStatsGrid>
            </Box>

            <Box sx={routeSectionPaperSx}>
                <Typography
                    variant="subtitle2"
                    sx={[
                        { mb: 1.5, fontWeight: 700, color: 'success.dark' },
                        (theme) => theme.applyStyles('dark', { color: 'success.main' }),
                    ]}
                >
                    {perRideSectionTitle(aggregateMode)}
                </Typography>
                <HealthStatsGrid>
                    <RouteStatCard
                        variant="range"
                        label={routeStatDistanceSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.distanceKm, aggregateMode, 2)}
                        minMaxValue={formatSpanMinMax(stats.distanceKm, 2)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatElevationSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.elevation, aggregateMode, 0)}
                        minMaxValue={formatSpanMinMax(stats.elevation, 0)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatAvgSpeedSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.avgSpeed, aggregateMode, 1)}
                        minMaxValue={formatSpanMinMax(stats.avgSpeed, 1)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatMaxSpeedSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.maxSpeed, aggregateMode, 1)}
                        minMaxValue={formatSpanMinMax(stats.maxSpeed, 1)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatAvgHrSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.avgHr, aggregateMode, 0)}
                        minMaxValue={formatSpanMinMax(stats.avgHr, 0)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatMaxHrSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.maxHr, aggregateMode, 0)}
                        minMaxValue={formatSpanMinMax(stats.maxHr, 0)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatKcalSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.caloriesBurned, aggregateMode, 0)}
                        minMaxValue={formatSpanMinMax(stats.caloriesBurned, 0)}
                    />
                    <RouteStatCard
                        variant="range"
                        label={routeStatCalMinSpan(aggregateMode)}
                        centerValue={formatSpanCenter(stats.caloriesPerMin, aggregateMode, 2)}
                        minMaxValue={formatSpanMinMax(stats.caloriesPerMin, 2)}
                    />
                    <RouteStatCard
                        wide
                        variant="range"
                        label={routeStatMovingSpan(aggregateMode)}
                        centerValue={formatSecSpanCenter(stats.movingSec, aggregateMode)}
                        minMaxValue={formatSecSpanMinMax(stats.movingSec)}
                    />
                    <RouteStatCard
                        wide
                        variant="range"
                        label={routeStatTotalTimeSpan(aggregateMode)}
                        centerValue={formatSecSpanCenter(stats.totalSec, aggregateMode)}
                        minMaxValue={formatSecSpanMinMax(stats.totalSec)}
                    />
                </HealthStatsGrid>
            </Box>
        </Box>
    );
}
