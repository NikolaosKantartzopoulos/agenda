'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Divider,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import HealthLogActionsMenu from './HealthLogActionsMenu';

import type { DailyLogDto, MacroRangeDto } from '../_types/health-types';
import {
    balanceCellStyle,
    cellSx,
    calorieBalance,
    carbsCellStyle,
    fatCellStyle,
    fiberCellStyle,
    netCellStyle,
    proteinCellStyle,
} from '../_utils/healthColors';
import { formatDisplayDate } from '../_utils/dateHelpers';
import { dayCaloriesBurned } from '../_utils/exerciseSection';
import { healthMobileMetricLabels } from '../_utils/healthUiLabels';

type Props = {
    rows: DailyLogDto[];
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

function metricChip(
    label: string,
    value: string | number,
    bgcolor?: string,
    color?: string
) {
    const labelColor = bgcolor ? 'inherit' : 'text.secondary';
    const valueColor = bgcolor ? 'inherit' : 'text.primary';

    return (
        <Box
            sx={{
                px: 0.5,
                py: 0.5,
                borderRadius: 1,
                ...(bgcolor
                    ? cellSx({ bgcolor, color: color ?? 'text.primary' })
                    : { bgcolor: 'action.hover', color: 'text.primary' }),
                minWidth: 0,
            }}
        >
            <Typography
                variant="caption"
                sx={{
                    color: labelColor,
                    display: 'block',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}
            >
                {label}
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: valueColor,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}>
                {value}
            </Typography>
        </Box>
    );
}

const metricRowSx = (columns: number) =>
    ({
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: 0.5,
    }) as const;

export default function HealthLogMobileList({
    rows,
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
    if (rows.length === 0) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    py: 2
                }}>{tr("No entries in this range.")}
                            </Typography>
        );
    }

    return (
        <Stack
            spacing={1.5}
            divider={<Divider />}
            sx={{ display: { xs: 'flex', md: 'none' } }}
        >
            {rows.map((row) => {
                const n = row.nutrition;
                const burned = dayCaloriesBurned(row);
                const net = n.caloriesConsumed - burned;
                const balance = calorieBalance(net, maintenanceCalories);

                const netStyle = netCellStyle(net, maintenanceCalories);
                const balanceStyle = balanceCellStyle(balance);
                const fatStyle = fatCellStyle(maintenanceCalories, macroRanges, n.fatGrams);
                const proteinStyle = proteinCellStyle(
                    maintenanceCalories,
                    macroRanges,
                    n.proteinGrams
                );
                const carbsStyle = carbsCellStyle(maintenanceCalories, macroRanges, n.carbsGrams);
                const fiberStyle = fiberCellStyle(
                    maintenanceCalories,
                    macroRanges,
                    n.fiberGrams ?? 0
                );

                const weightDisplay =
                    row.weight != null && Number.isFinite(row.weight) ? row.weight : '—';
                const viewLog = () => onView(row.logDate);

                return (
                    <Box key={row.logDate} onClick={viewLog} sx={{ cursor: 'pointer' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 0.5,
                                mb: 0.75,
                            }}
                        >
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {formatDisplayDate(row.logDate)}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                                <IconButton
                                    size="small"
                                    aria-label={tr("View")}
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
                            </Box>
                        </Box>
                        <Box sx={metricRowSx(3)}>
                            {metricChip(
                                healthMobileMetricLabels.net,
                                net,
                                netStyle.bgcolor,
                                netStyle.color
                            )}
                            {metricChip(
                                healthMobileMetricLabels.balance,
                                balance,
                                balanceStyle.bgcolor,
                                balanceStyle.color
                            )}
                            {metricChip(healthMobileMetricLabels.weight, weightDisplay)}
                        </Box>
                        <Box sx={{ ...metricRowSx(4), mt: 0.5 }}>
                            {metricChip(
                                healthMobileMetricLabels.carbs,
                                n.carbsGrams,
                                carbsStyle.bgcolor,
                                carbsStyle.color
                            )}
                            {metricChip(
                                healthMobileMetricLabels.protein,
                                n.proteinGrams,
                                proteinStyle.bgcolor,
                                proteinStyle.color
                            )}
                            {metricChip(
                                healthMobileMetricLabels.fat,
                                n.fatGrams,
                                fatStyle.bgcolor,
                                fatStyle.color
                            )}
                            {metricChip(
                                healthMobileMetricLabels.fiber,
                                n.fiberGrams ?? 0,
                                fiberStyle.bgcolor,
                                fiberStyle.color
                            )}
                        </Box>
                    </Box>
                );
            })}
        </Stack>
    );
}
