'use client';

import { translate as tr } from '@/i18n/translate';
import {
    IconButton,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HealthLogActionsMenu from './HealthLogActionsMenu';

import type { DailyLogDto, MacroRangeDto } from '../_types/health-types';
import {
    balanceCellStyle,
    burnedCellStyle,
    calorieBalance,
    carbsCellStyle,
    consumedCellStyle,
    fatCellStyle,
    fiberCellStyle,
    netCellStyle,
    proteinCellStyle,
} from '../_utils/healthColors';
import { healthListTableColSpan } from '../_utils/healthTableConstants';
import { comparativeCellStyle, computeHealthListStats } from '../_utils/healthListColors';
import { dayCaloriesBurned } from '../_utils/exerciseSection';
import { formatDisplayDate } from '../_utils/dateHelpers';
import ColoredTableCell from './ColoredTableCell';

type Props = {
    rows: DailyLogDto[];
    allLogsForStats: DailyLogDto[];
    macroRanges: MacroRangeDto[];
    maintenanceCalories: number;
    onView: (logDate: string) => void;
    onEdit: (logDate: string) => void;
    onDelete: (logDate: string) => void;
    onAddMeals: (logDate: string) => void;
    onEmptyMeals: (logDate: string) => void;
    onSetWeight: (log: DailyLogDto) => void;
    onAddBike: (logDate: string) => void;
    onUpdateBike: (logDate: string) => void;
    onDeleteBike: (logDate: string) => void;
    onAddRun: (logDate: string) => void;
    onUpdateRun: (logDate: string) => void;
    onDeleteRun: (logDate: string) => void;
};

export default function HealthLogsTableBody({
    rows,
    allLogsForStats,
    macroRanges,
    maintenanceCalories,
    onView,
    onEdit,
    onDelete,
    onAddMeals,
    onEmptyMeals,
    onSetWeight,
    onAddBike,
    onUpdateBike,
    onDeleteBike,
    onAddRun,
    onUpdateRun,
    onDeleteRun,
}: Props) {
    const stats = computeHealthListStats(allLogsForStats);
    const colSpan = healthListTableColSpan();

    if (rows.length === 0) {
        return (
            <TableBody>
                <TableRow>
                    <TableCell colSpan={colSpan}>
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>

                            {tr("No entries in this range.")}
                        </Typography>
                    </TableCell>
                </TableRow>
            </TableBody>
        );
    }

    return (
        <TableBody>
            {rows.map((row) => {
                const n = row.nutrition;
                const burned = dayCaloriesBurned(row);
                const net = n.caloriesConsumed - burned;
                const balance = calorieBalance(net, maintenanceCalories);
                const kcal = n.caloriesConsumed;
                const viewLog = () => onView(row.logDate);

                return (
                    <TableRow key={row.logDate} hover onClick={viewLog} sx={{ cursor: 'pointer' }}>
                        <TableCell>{formatDisplayDate(row.logDate)}</TableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={comparativeCellStyle(
                                row.weight ?? null,
                                stats.weight.min,
                                stats.weight.max,
                                false
                            )}
                        >
                            {row.weight ?? '—'}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            sectionStart
                            colorStyle={consumedCellStyle(kcal, maintenanceCalories)}
                        >
                            {kcal}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={burnedCellStyle(burned)}>
                            {burned}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={netCellStyle(net, maintenanceCalories)}
                        >
                            {net}
                        </ColoredTableCell>
                        <ColoredTableCell align="right" colorStyle={balanceCellStyle(balance)}>
                            {balance}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            sectionStart
                            colorStyle={carbsCellStyle(maintenanceCalories, macroRanges, n.carbsGrams)}
                        >
                            {n.carbsGrams}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={proteinCellStyle(maintenanceCalories, macroRanges, n.proteinGrams)}
                        >
                            {n.proteinGrams}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={fatCellStyle(maintenanceCalories, macroRanges, n.fatGrams)}
                        >
                            {n.fatGrams}
                        </ColoredTableCell>
                        <ColoredTableCell
                            align="right"
                            colorStyle={fiberCellStyle(maintenanceCalories, macroRanges, n.fiberGrams ?? 0)}
                        >
                            {n.fiberGrams ?? 0}
                        </ColoredTableCell>
                        <TableCell align="right" sx={{ py: 0.25, px: 0.25, whiteSpace: 'nowrap' }}>
                            <IconButton
                                size="small"
                                sx={{ p: 0.35 }}
                                aria-label="view"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    viewLog();
                                }}
                            >
                                <VisibilityIcon fontSize="small" />
                            </IconButton>
                            <HealthLogActionsMenu
                                log={row}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onAddMeals={onAddMeals}
                                onEmptyMeals={onEmptyMeals}
                                onSetWeight={onSetWeight}
                                onAddBike={onAddBike}
                                onUpdateBike={onUpdateBike}
                                onDeleteBike={onDeleteBike}
                                onAddRun={onAddRun}
                                onUpdateRun={onUpdateRun}
                                onDeleteRun={onDeleteRun}
                            />
                        </TableCell>
                    </TableRow>
                );
            })}
        </TableBody>
    );
}
