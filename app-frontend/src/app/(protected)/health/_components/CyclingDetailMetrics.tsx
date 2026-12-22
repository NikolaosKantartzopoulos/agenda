'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Typography,
} from '@mui/material';

import type { CyclingSection, HrZoneBpmLimits } from '../_types/health-types';
import { cellSx, type CellStyle } from '../_utils/healthColors';
import {
    comparativeCellStyle,
    medianComparativeCellStyle,
    parseDurationSeconds,
    type HealthListStats,
} from '../_utils/healthListColors';
import { hrZoneBpmCellStyle } from '../_utils/hrZoneBpm';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../cycling/_utils/routeColors';
import RouteLink from '../cycling/_components/RouteLink';
import ColoredTableCell from './ColoredTableCell';

type Props = {
    cycling: CyclingSection;
    stats: HealthListStats;
    hrZoneBpm: HrZoneBpmLimits;
    routesBase?: string;
    compareLabel?: string;
};

type MetricCell = {
    label: string;
    value: string;
    colorStyle?: CellStyle;
};

const labelCellSx = {
    width: { xs: '54%', sm: '18%' },
    color: 'text.secondary',
    py: 1,
    borderRight: 1,
    borderColor: 'divider',
} as const;

const valueCellSx = { width: { xs: '46%', sm: '32%' }, py: 1, fontWeight: 500 } as const;

function buildMetricRows(
    c: CyclingSection,
    stats: HealthListStats,
    hrZoneBpm: HrZoneBpmLimits
): [MetricCell, MetricCell | null][] {
    const movSec = parseDurationSeconds(c.movingTime);
    const totSec = parseDurationSeconds(c.totalTime);

    const rows: [MetricCell, MetricCell | null][] = [
        [
            {
                label: tr("Avg speed"),
                value: c.avgSpeed != null ? tr("{0} km/h", [c.avgSpeed]) : '—',
                colorStyle: comparativeCellStyle(
                    c.avgSpeed ?? null,
                    stats.avgSpeed.min,
                    stats.avgSpeed.max,
                    true
                ),
            },
            {
                label: tr("Max speed"),
                value: c.maxSpeed != null ? tr("{0} km/h", [c.maxSpeed]) : '—',
                colorStyle: comparativeCellStyle(
                    c.maxSpeed ?? null,
                    stats.maxSpeed.min,
                    stats.maxSpeed.max,
                    true
                ),
            },
        ],
        [
            {
                label: tr("Avg HR"),
                value: c.avgHr != null ? String(c.avgHr) : '—',
                colorStyle: hrZoneBpmCellStyle(c.avgHr ?? null, hrZoneBpm),
            },
            {
                label: tr("Max HR"),
                value: c.maxHr != null ? String(c.maxHr) : '—',
                colorStyle: hrZoneBpmCellStyle(c.maxHr ?? null, hrZoneBpm),
            },
        ],
        [
            {
                label: tr("Distance"),
                value: c.distanceKm != null ? tr("{0} km", [c.distanceKm]) : '—',
                colorStyle: comparativeCellStyle(
                    c.distanceKm ?? null,
                    stats.distanceKm.min,
                    stats.distanceKm.max,
                    true
                ),
            },
            {
                label: tr("Elevation"),
                value: c.elevationGain != null ? `${c.elevationGain} m` : '—',
                colorStyle: medianComparativeCellStyle(
                    c.elevationGain ?? null,
                    stats.elevation.median,
                    stats.elevation.mad,
                    true
                ),
            },
        ],
        [
            {
                label: tr("Moving"),
                value: c.movingTime ?? '—',
                colorStyle: comparativeCellStyle(
                    movSec,
                    stats.movingSec.min,
                    stats.movingSec.max,
                    false
                ),
            },
            {
                label: tr("Total"),
                value: c.totalTime ?? '—',
                colorStyle: comparativeCellStyle(
                    totSec,
                    stats.totalSec.min,
                    stats.totalSec.max,
                    false
                ),
            },
        ],
        [
            {
                label: tr("Cal/min"),
                value: c.caloriesPerMin != null ? String(c.caloriesPerMin) : '—',
                colorStyle: comparativeCellStyle(
                    c.caloriesPerMin ?? null,
                    stats.caloriesPerMin.min,
                    stats.caloriesPerMin.max,
                    true
                ),
            },
            null,
        ],
    ];

    return rows;
}

function MetricCells({ metric }: { metric: MetricCell }) {
    return (
        <>
            <TableCell sx={labelCellSx}>{metric.label}</TableCell>
            <ColoredTableCell align="left" colorStyle={metric.colorStyle} sx={valueCellSx}>
                {metric.value}
            </ColoredTableCell>
        </>
    );
}

export default function CyclingDetailMetrics({
    cycling,
    stats,
    hrZoneBpm,
    routesBase,
    compareLabel = 'rides',
}: Props) {
    const rows = buildMetricRows(cycling, stats, hrZoneBpm);
    const routeStyle = React.useMemo(() => {
        const map = buildRouteColorIndexMap(
            cycling.routeDescription ? [cycling.routeDescription] : []
        );
        return routeDescriptionCellStyle(cycling.routeDescription, map);
    }, [cycling.routeDescription]);

    return (
        <Box>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small" sx={{ tableLayout: 'fixed', '& tr:last-child > td': { borderBottom: 0 } }}>
                    <TableBody sx={{
                        display: { xs: 'table-row-group', sm: 'none' },
                        '& td': { px: 1.5, overflowWrap: 'anywhere' },
                    }}>
                        {rows.flatMap(([left, right]) => right ? [left, right] : [left]).map((metric) => (
                            <TableRow key={metric.label}>
                                <MetricCells metric={metric} />
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableBody sx={{ display: { xs: 'none', sm: 'table-row-group' } }}>
                        {rows.map(([left, right]) => (
                            <TableRow key={left.label}>
                                <MetricCells metric={left} />
                                {right ? <MetricCells metric={right} /> : <TableCell colSpan={2} sx={{ py: 1 }} />}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Typography
                variant="caption"
                sx={{
                    color: "text.secondary",
                    mt: 0.75,
                    display: 'block'
                }}>

                {tr("Avg/max HR use your zone BPM settings; other metrics vs")} {compareLabel}  {tr("in the previous month")}
            </Typography>
            {cycling.routeDescription?.trim() && (
                <Paper
                    variant="outlined"
                    sx={{
                        p: 1.5,
                        mt: 1.5,
                        ...cellSx(routeStyle),
                        borderRadius: 1.5,
                    }}
                >
                    <Typography
                        variant="caption"
                        gutterBottom
                        sx={{
                            color: "text.secondary",
                            display: "block",
                            fontWeight: 600
                        }}>

                        {tr("🗺️ Route")}
                    </Typography>
                    <RouteLink
                        routeDescription={cycling.routeDescription}
                        routesBase={routesBase}
                        sx={{ fontSize: '1rem', lineHeight: 1.5, fontWeight: 600 }}
                    />
                </Paper>
            )}
        </Box>
    );
}
