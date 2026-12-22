'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import type { DailyLogDto } from '../../_types/health-types';
import { formatDisplayDate, todayIso } from '../../_utils/dateHelpers';
import { healthColumnLabels, healthRunningRouteStatLabels } from '../../_utils/healthUiLabels';
import { routeHistoryTableSx, routeSectionPaperSx } from '../_utils/routeDetailLayout';
import RouteRideHistoryActions from './RouteRideHistoryActions';

type Props = {
    rides: DailyLogDto[];
    onOpenDay: (logDate: string) => void;
    onDuplicateForToday: (ride: DailyLogDto) => void;
    duplicatingLogDate: string | null;
    onDeleteBike: (logDate: string) => void;
};

export default function RouteRideHistoryTable({
    rides,
    onOpenDay,
    onDuplicateForToday,
    duplicatingLogDate,
    onDeleteBike,
}: Props) {
    const today = todayIso();

    if (rides.length === 0) {
        return (
            <Typography variant="body2" sx={{
                color: "text.secondary"
            }}>{tr("No runs for this route.")}
                            </Typography>
        );
    }

    return (
        <Box sx={routeSectionPaperSx}>
            <Typography
                variant="subtitle2"
                sx={[
                    { mb: 1.5, fontWeight: 700, color: 'primary.dark' },
                    (theme) => theme.applyStyles('dark', { color: 'primary.main' }),
                ]}
            >
                {healthRunningRouteStatLabels.history}
            </Typography>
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
                            const c = row.running!;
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
                                    <TableCell align="right">
                                        {c.distanceKm != null ? c.distanceKm.toFixed(2) : '—'}
                                    </TableCell>
                                    <TableCell align="right">{c.elevationGain ?? '—'}</TableCell>
                                    <TableCell align="right">{c.avgSpeed ?? '—'}</TableCell>
                                    <TableCell align="right">{c.maxSpeed ?? '—'}</TableCell>
                                    <TableCell align="right">{c.avgHr ?? '—'}</TableCell>
                                    <TableCell align="right">{c.caloriesBurned ?? '—'}</TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {c.movingTime ?? '—'}
                                    </TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {c.totalTime ?? '—'}
                                    </TableCell>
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
