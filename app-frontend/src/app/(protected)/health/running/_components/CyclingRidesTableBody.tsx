'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { TableBody, TableCell, TableRow, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

import ColoredTableCell from '../../_components/ColoredTableCell';
import type { DailyLogDto, HrZoneBpmLimits } from '../../_types/health-types';
import { cellSx } from '../../_utils/healthColors';
import {
    comparativeCellStyle,
    computeHealthListStats,
    medianComparativeCellStyle,
    parseDurationSeconds,
    zonePercentCellStyle,
} from '../../_utils/healthListColors';
import { hrZoneBpmCellStyle } from '../../_utils/hrZoneBpm';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { cyclingRouteCellSx, healthTableSectionDividerSx } from '../../_utils/healthTableLayout';
import RouteLink from './RouteLink';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../_utils/routeColors';

type Props = {
    rows: DailyLogDto[];
    allRidesForStats: DailyLogDto[];
    hrZoneBpm: HrZoneBpmLimits;
    onOpenDay?: (logDate: string) => void;
};

function zoneDisplay(v: number | null | undefined): string {
    return v != null ? String(v) : '-';
}

export default function CyclingRidesTableBody({
    rows,
    allRidesForStats,
    hrZoneBpm,
    onOpenDay,
}: Props) {
    const stats = computeHealthListStats(allRidesForStats, 'running');
    const routeColorIndexMap = React.useMemo(
        () =>
            buildRouteColorIndexMap(
                allRidesForStats.map((r) => r.running?.routeDescription)
            ),
        [allRidesForStats]
    );

    if (rows.length === 0) {
        return (
            <TableBody>
                <TableRow>
                    <TableCell colSpan={16}>
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>

                            {tr("No runs in this date range.")}
                        </Typography>
                    </TableCell>
                </TableRow>
            </TableBody>
        );
    }

    return (
        <TableBody>
            {rows.map((row) => {
                const c = row.running!;
                const movSec = parseDurationSeconds(c.movingTime);
                const routeStyle = routeDescriptionCellStyle(
                    c.routeDescription,
                    routeColorIndexMap
                );

                return (
                    <TableRow key={row.logDate} hover>
                        <TableCell
                            sx={{
                                cursor: onOpenDay ? 'pointer' : undefined,
                                textDecoration: onOpenDay ? 'underline' : undefined,
                            }}
                            onClick={onOpenDay ? () => onOpenDay(row.logDate) : undefined}
                        >
                            {formatDisplayDate(row.logDate)}
                        </TableCell>
                        <ColoredTableCell
                            align="right"
                            sectionStart
                            colorStyle={zonePercentCellStyle(c.hrZones?.z1, stats.hrZones.z1)}
                        >
                            {zoneDisplay(c.hrZones?.z1)}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={zonePercentCellStyle(c.hrZones?.z2, stats.hrZones.z2)}>
                            {zoneDisplay(c.hrZones?.z2)}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={zonePercentCellStyle(c.hrZones?.z3, stats.hrZones.z3)}>
                            {zoneDisplay(c.hrZones?.z3)}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={zonePercentCellStyle(c.hrZones?.z4, stats.hrZones.z4)}>
                            {zoneDisplay(c.hrZones?.z4)}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={zonePercentCellStyle(c.hrZones?.z5, stats.hrZones.z5)}>
                            {zoneDisplay(c.hrZones?.z5)}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={comparativeCellStyle(
                                c.avgSpeed ?? null,
                                stats.avgSpeed.min,
                                stats.avgSpeed.max,
                                true
                            )}
                        >
                            {c.avgSpeed ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={comparativeCellStyle(
                                c.maxSpeed ?? null,
                                stats.maxSpeed.min,
                                stats.maxSpeed.max,
                                true
                            )}
                        >
                            {c.maxSpeed ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={hrZoneBpmCellStyle(c.avgHr ?? null, hrZoneBpm)}
                        >
                            {c.avgHr ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={hrZoneBpmCellStyle(c.maxHr ?? null, hrZoneBpm)}
                        >
                            {c.maxHr ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                movSec,
                                stats.movingSec.median,
                                stats.movingSec.mad,
                                true
                            )}
                            sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                        >
                            {c.movingTime ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                parseDurationSeconds(c.totalTime),
                                stats.totalSec.median,
                                stats.totalSec.mad,
                                true
                            )}
                            sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                        >
                            {c.totalTime ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                c.distanceKm ?? null,
                                stats.distanceKm.median,
                                stats.distanceKm.mad,
                                true
                            )}
                        >
                            {c.distanceKm != null ? c.distanceKm.toFixed(2) : '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                c.caloriesBurned ?? null,
                                stats.caloriesBurned.median,
                                stats.caloriesBurned.mad,
                                true
                            )}
                        >
                            {c.caloriesBurned ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                c.elevationGain ?? null,
                                stats.elevation.median,
                                stats.elevation.mad,
                                true
                            )}
                        >
                            {c.elevationGain ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={medianComparativeCellStyle(
                                c.caloriesPerMin ?? null,
                                stats.caloriesPerMin.median,
                                stats.caloriesPerMin.mad,
                                true
                            )}
                        >
                            {c.caloriesPerMin ?? '—'}
                        </ColoredTableCell>
                        <TableCell
                            sx={[
                                cellSx(routeStyle),
                                healthTableSectionDividerSx,
                                cyclingRouteCellSx,
                                { fontSize: '0.8rem' },
                            ] as SxProps<Theme>}
                        >
                            <RouteLink routeDescription={c.routeDescription} />
                        </TableCell>
                    </TableRow>
                );
            })}
        </TableBody>
    );
}
