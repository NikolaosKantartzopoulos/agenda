'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    FormControlLabel,
    Paper,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import ColoredTableCell from '../../_components/ColoredTableCell';
import type { DailyLogDto, HrZoneBpmLimits } from '../../_types/health-types';
import { formatDisplayDate, todayIso } from '../../_utils/dateHelpers';
import {
    comparativeCellStyle,
    computeHealthListStats,
    medianComparativeCellStyle,
    parseDurationSeconds,
    zonePercentCellStyle,
} from '../../_utils/healthListColors';
import { hrZoneBpmCellStyle } from '../../_utils/hrZoneBpm';
import { healthColumnLabels, healthRouteStatLabels } from '../../_utils/healthUiLabels';
import { routeHistoryTableSx, routeSectionPaperSx } from '../_utils/routeDetailLayout';
import RouteRideHistoryActions from './RouteRideHistoryActions';

type Props = {
    rides: DailyLogDto[];
    hrZoneBpm: HrZoneBpmLimits;
    onOpenDay: (logDate: string) => void;
    onDuplicateForToday: (ride: DailyLogDto) => void;
    duplicatingLogDate: string | null;
    onDeleteBike: (logDate: string) => void;
};

export default function RouteRideHistoryTable({
    rides,
    hrZoneBpm,
    onOpenDay,
    onDuplicateForToday,
    duplicatingLogDate,
    onDeleteBike,
}: Props) {
    const today = todayIso();
    const stats = computeHealthListStats(rides);
    const [showHrZones, setShowHrZones] = React.useState(false);

    if (rides.length === 0) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: 'text.secondary',
                }}
            >

                {tr("No rides for this route.")}
            </Typography>
        );
    }

    return (
        <Box sx={routeSectionPaperSx}>
            <Box
                sx={{
                    mb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Typography
                    variant="subtitle2"
                    sx={[
                        { fontWeight: 700, color: 'primary.dark' },
                        (theme) => theme.applyStyles('dark', { color: 'primary.main' }),
                    ]}
                >
                    {healthRouteStatLabels.history}
                </Typography>
                <FormControlLabel
                    label={tr("HR zones")}
                    control={
                        <Switch
                            size="small"
                            checked={showHrZones}
                            onChange={(_, checked) => setShowHrZones(checked)}
                        />
                    }
                    sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: '0.8125rem' } }}
                />
            </Box>
            <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                    width: '100%',
                    overflowX: 'auto',
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Table stickyHeader sx={routeHistoryTableSx}>
                    <TableHead>
                        <TableRow>
                            <TableCell>{healthColumnLabels.date}</TableCell>
                            {showHrZones && (
                                <>
                                    <TableCell align="right">{healthColumnLabels.z1}</TableCell>
                                    <TableCell align="right">{healthColumnLabels.z2}</TableCell>
                                    <TableCell align="right">{healthColumnLabels.z3}</TableCell>
                                    <TableCell align="right">{healthColumnLabels.z4}</TableCell>
                                    <TableCell align="right">{healthColumnLabels.z5}</TableCell>
                                </>
                            )}
                            <TableCell align="right">{healthColumnLabels.distanceKm}</TableCell>
                            <TableCell align="right">{healthColumnLabels.elevation}</TableCell>
                            <TableCell align="right">{healthColumnLabels.avgSpeed}</TableCell>
                            <TableCell align="right">{healthColumnLabels.maxSpeed}</TableCell>
                            <TableCell align="right">{healthColumnLabels.avgHr}</TableCell>
                            <TableCell align="right">{healthColumnLabels.burned}</TableCell>
                            <TableCell align="right">{healthColumnLabels.moving}</TableCell>
                            <TableCell align="right">{healthColumnLabels.total}</TableCell>
                            <TableCell />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rides.map((row) => {
                            const c = row.cycling!;
                            const movingSeconds = parseDurationSeconds(c.movingTime);
                            const totalSeconds = parseDurationSeconds(c.totalTime);
                            const isToday = row.logDate === today;
                            const isCopying = duplicatingLogDate === row.logDate;
                            return (
                                <TableRow
                                    key={row.logDate}
                                    hover
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() => onOpenDay(row.logDate)}
                                >
                                    <TableCell
                                        sx={(theme) => ({
                                            fontWeight: 600,
                                            color: 'primary.dark',
                                            textDecoration: 'underline',
                                            ...theme.applyStyles('dark', { color: 'primary.main' }),
                                        })}
                                    >
                                        {formatDisplayDate(row.logDate)}
                                    </TableCell>
                                    {showHrZones && (
                                        <>
                                            <ColoredTableCell
                                                align="right"
                                                colorStyle={zonePercentCellStyle(
                                                    c.hrZones?.z1,
                                                    stats.hrZones.z1,
                                                )}
                                            >
                                                {c.hrZones?.z1 ?? '-'}
                                            </ColoredTableCell>
                                            <ColoredTableCell
                                                align="right"
                                                colorStyle={zonePercentCellStyle(
                                                    c.hrZones?.z2,
                                                    stats.hrZones.z2,
                                                )}
                                            >
                                                {c.hrZones?.z2 ?? '-'}
                                            </ColoredTableCell>
                                            <ColoredTableCell
                                                align="right"
                                                colorStyle={zonePercentCellStyle(
                                                    c.hrZones?.z3,
                                                    stats.hrZones.z3,
                                                )}
                                            >
                                                {c.hrZones?.z3 ?? '-'}
                                            </ColoredTableCell>
                                            <ColoredTableCell
                                                align="right"
                                                colorStyle={zonePercentCellStyle(
                                                    c.hrZones?.z4,
                                                    stats.hrZones.z4,
                                                )}
                                            >
                                                {c.hrZones?.z4 ?? '-'}
                                            </ColoredTableCell>
                                            <ColoredTableCell
                                                align="right"
                                                colorStyle={zonePercentCellStyle(
                                                    c.hrZones?.z5,
                                                    stats.hrZones.z5,
                                                )}
                                            >
                                                {c.hrZones?.z5 ?? '-'}
                                            </ColoredTableCell>
                                        </>
                                    )}
                                    <ColoredTableCell
                                        align="right"
                                        colorStyle={medianComparativeCellStyle(
                                            c.distanceKm ?? null,
                                            stats.distanceKm.median,
                                            stats.distanceKm.mad,
                                            true,
                                        )}
                                    >
                                        {c.distanceKm != null ? c.distanceKm.toFixed(2) : '—'}
                                    </ColoredTableCell>
                                    <ColoredTableCell
                                        align="right"
                                        colorStyle={medianComparativeCellStyle(
                                            c.elevationGain ?? null,
                                            stats.elevation.median,
                                            stats.elevation.mad,
                                            true,
                                        )}
                                    >
                                        {c.elevationGain ?? '—'}
                                    </ColoredTableCell>
                                    <ColoredTableCell
                                        align="right"
                                        colorStyle={comparativeCellStyle(
                                            c.avgSpeed ?? null,
                                            stats.avgSpeed.min,
                                            stats.avgSpeed.max,
                                            true,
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
                                            true,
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
                                        colorStyle={medianComparativeCellStyle(
                                            c.caloriesBurned ?? null,
                                            stats.caloriesBurned.median,
                                            stats.caloriesBurned.mad,
                                            true,
                                        )}
                                    >
                                        {c.caloriesBurned ?? '—'}
                                    </ColoredTableCell>
                                    <ColoredTableCell
                                        align="right"
                                        colorStyle={medianComparativeCellStyle(
                                            movingSeconds,
                                            stats.movingSec.median,
                                            stats.movingSec.mad,
                                            false,
                                        )}
                                        sx={{ whiteSpace: 'nowrap' }}
                                    >
                                        {c.movingTime ?? '—'}
                                    </ColoredTableCell>
                                    <ColoredTableCell
                                        align="right"
                                        colorStyle={medianComparativeCellStyle(
                                            totalSeconds,
                                            stats.totalSec.median,
                                            stats.totalSec.mad,
                                            false,
                                        )}
                                        sx={{ whiteSpace: 'nowrap' }}
                                    >
                                        {c.totalTime ?? '—'}
                                    </ColoredTableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ py: 0.25, px: 0.5, whiteSpace: 'nowrap' }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <RouteRideHistoryActions
                                            ride={row}
                                            duplicateDisabled={isToday || isCopying}
                                            onDuplicateForToday={onDuplicateForToday}
                                            onDeleteBike={onDeleteBike}
                                        />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
