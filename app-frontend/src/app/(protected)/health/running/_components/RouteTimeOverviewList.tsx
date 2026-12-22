'use client';

import * as React from 'react';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useRouter } from 'next/navigation';

import {
    roundTotalTimeForDisplay,
    sortRouteTimeOverviewRows,
    type RouteTimeOverviewRow,
} from '../_utils/routeTimeOverview';
import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import { spanCenter } from '../_utils/routeAggregateMode';
import { formatDurationHoursMinutes, formatTotalSeconds } from '../_utils/cyclingHelpers';
import { buildRouteDetailHref } from '../_utils/routeParam';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../_utils/routeColors';
import {
    healthRunningRoutesByTimeLabels,
    runningRoutesByTimeCalMinLabel,
    runningRoutesByTimeKcalLabel,
    runningRoutesByTimeTotalLabel,
} from '../../_utils/healthUiLabels';
import RouteLink from './RouteLink';
import { routeSectionPaperSx } from '../_utils/routeDetailLayout';

type Props = {
    rows: RouteTimeOverviewRow[];
    aggregateMode: RouteAggregateMode;
};

function formatSec(sec: number | null): string {
    if (sec == null || !Number.isFinite(sec)) return '—';
    return formatTotalSeconds(sec);
}

function formatDisplayTotalSec(sec: number | null): string {
    if (sec == null || !Number.isFinite(sec)) return '—';
    return formatDurationHoursMinutes(roundTotalTimeForDisplay(sec));
}

function formatKcal(value: number | null): string {
    if (value == null || !Number.isFinite(value)) return '—';
    return String(Math.round(value));
}

function formatCalMin(value: number | null): string {
    if (value == null || !Number.isFinite(value)) return '—';
    return value.toFixed(2);
}

function RouteMetricBlock({
    label,
    center,
    min,
    max,
    formatValue,
    formatCenterValue,
}: {
    label: string;
    center: number | null;
    min: number | null;
    max: number | null;
    formatValue: (v: number | null) => string;
    formatCenterValue?: (v: number | null) => string;
}) {
    const formatCenter = formatCenterValue ?? formatValue;
    return (
        <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, minWidth: { sm: 100 } }}>
            <Typography
                variant="caption"
                sx={{
                    color: "text.secondary",
                    display: "block",
                    fontWeight: 600
                }}>
                {label}
            </Typography>
            <Typography
                variant="body1"
                sx={{
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: 'primary.dark',
                    fontVariantNumeric: 'tabular-nums',
                }}
            >
                {formatCenter(center)}
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    mt: 0.5,
                    fontVariantNumeric: 'tabular-nums'
                }}>
                {healthRunningRoutesByTimeLabels.minMax}: {formatValue(min)} – {formatValue(max)}
            </Typography>
        </Box>
    );
}

export default function RouteTimeOverviewList({ rows, aggregateMode }: Props) {
    const router = useRouter();
    const sortedRows = React.useMemo(
        () => sortRouteTimeOverviewRows(rows, aggregateMode),
        [rows, aggregateMode]
    );
    const colorMap = React.useMemo(
        () => buildRouteColorIndexMap(sortedRows.map((r) => r.routeLabel)),
        [sortedRows]
    );

    if (sortedRows.length === 0) {
        return (
            <Typography variant="body2" sx={{
                color: "text.secondary"
            }}>
                {healthRunningRoutesByTimeLabels.empty}
            </Typography>
        );
    }

    return (
        <Stack spacing={1.5}>
            {sortedRows.map((row) => {
                const routeStyle = routeDescriptionCellStyle(row.routeLabel, colorMap);
                const href = buildRouteDetailHref(row.routeLabel);

                return (
                    <Paper
                        key={row.routeLabel}
                        elevation={0}
                        onClick={href ? () => router.push(href) : undefined}
                        sx={{
                            ...routeSectionPaperSx,
                            cursor: href ? 'pointer' : 'default',
                            borderLeft: `6px solid ${routeStyle.bgcolor}`,
                            transition: 'box-shadow 0.15s ease, transform 0.15s ease',
                            '&:hover': href
                                ? {
                                      boxShadow: '0 4px 16px rgba(25, 118, 210, 0.12)',
                                      transform: 'translateY(-1px)',
                                  }
                                : undefined,
                        }}
                    >
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            useFlexGap
                            sx={{
                                alignItems: { sm: 'center' }
                            }}
                        >
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Box onClick={(e) => e.stopPropagation()}>
                                    <RouteLink
                                        routeDescription={row.routeLabel}
                                        sx={{ fontWeight: 700, fontSize: '1.05rem' }}
                                    />
                                </Box>
                                <Chip
                                    size="small"
                                    label={`${row.rideCount} ${row.rideCount === 1 ? 'run' : 'runs'}`}
                                    sx={{ mt: 0.75, height: 22, fontSize: '0.75rem' }}
                                />
                            </Box>

                            <Stack
                                direction={{ xs: 'column', md: 'row' }}
                                spacing={{ xs: 1.5, md: 3 }}
                                useFlexGap
                                sx={{ flexShrink: 0 }}
                            >
                                <RouteMetricBlock
                                    label={runningRoutesByTimeTotalLabel(aggregateMode)}
                                    center={spanCenter(row.totalSec, aggregateMode)}
                                    min={row.totalSec.min}
                                    max={row.totalSec.max}
                                    formatValue={formatSec}
                                    formatCenterValue={formatDisplayTotalSec}
                                />
                                <RouteMetricBlock
                                    label={runningRoutesByTimeKcalLabel(aggregateMode)}
                                    center={spanCenter(row.caloriesBurned, aggregateMode)}
                                    min={row.caloriesBurned.min}
                                    max={row.caloriesBurned.max}
                                    formatValue={formatKcal}
                                />
                                <RouteMetricBlock
                                    label={runningRoutesByTimeCalMinLabel(aggregateMode)}
                                    center={spanCenter(row.caloriesPerMin, aggregateMode)}
                                    min={row.caloriesPerMin.min}
                                    max={row.caloriesPerMin.max}
                                    formatValue={formatCalMin}
                                />
                            </Stack>

                            {href && (
                                <ChevronRightIcon color="action" sx={{ display: { xs: 'none', sm: 'block' } }} />
                            )}
                        </Stack>
                    </Paper>
                );
            })}
        </Stack>
    );
}
