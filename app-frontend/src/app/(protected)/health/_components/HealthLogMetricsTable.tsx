'use client';

import {
    Box,
    ButtonBase,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';

import { translate as tr } from '@/i18n/translate';
import type { MealTotals } from '../meals/_utils/mealTotals';
import type { DailyLogDto, MacroRangeDto } from '../_types/health-types';
import {
    burnedCellStyle,
    carbsCellStyle,
    consumedCellStyle,
    elevationCellStyle,
    fatCellStyle,
    fiberCellStyle,
    netCellStyle,
    proteinCellStyle,
    type CellStyle,
} from '../_utils/healthColors';
import { dayCaloriesBurned } from '../_utils/exerciseSection';
import { healthColumnLabels, healthHints } from '../_utils/healthUiLabels';
import ColoredTableCell from './ColoredTableCell';
import {
    NutrientContributionDetails, useBreakdownPreview, type NutrientContribution,
} from './NutrientContributionsDialog';

type Props = {
    log: DailyLogDto;
    macroRanges: MacroRangeDto[];
    maintenanceCalories: number;
    targetFiberGrams: number;
    mealTargets: MealTotals;
};

type SummaryMetric = NutrientContribution | { kind: 'burned' | 'net' | 'elevation'; label: string; unit: string };

type SummaryColumn = {
    header: string;
    metric: SummaryMetric;
    value: number | null;
    colorStyle: CellStyle;
};

const triggerCellSx = { p: 0, position: 'relative' } as const;

export default function HealthLogMetricsTable({
    log,
    macroRanges,
    maintenanceCalories,
    targetFiberGrams,
    mealTargets,
}: Props) {
    const n = log.nutrition;
    const burned = dayCaloriesBurned(log);
    const net = n.caloriesConsumed - burned;
    const elevation = log.cycling?.elevationGain ?? null;
    const fiber = n.fiberGrams ?? 0;
    const columns: SummaryColumn[] = [
        { header: healthColumnLabels.consumed, metric: { key: 'kcal', label: tr("Calories"), unit: 'kcal', target: mealTargets.cals },
            value: n.caloriesConsumed, colorStyle: consumedCellStyle(n.caloriesConsumed, maintenanceCalories) },
        { header: healthColumnLabels.burned, metric: { kind: 'burned', label: tr("Burned"), unit: 'kcal' },
            value: burned, colorStyle: burnedCellStyle(burned) },
        { header: healthColumnLabels.net, metric: { kind: 'net', label: tr("Net"), unit: 'kcal' },
            value: net, colorStyle: netCellStyle(net, maintenanceCalories) },
        { header: healthColumnLabels.carbs, metric: { key: 'carbs', label: tr("Carbs"), unit: 'g', target: mealTargets.carbs },
            value: n.carbsGrams, colorStyle: carbsCellStyle(maintenanceCalories, macroRanges, n.carbsGrams) },
        { header: healthColumnLabels.protein, metric: { key: 'protein', label: tr("Protein"), unit: 'g', target: mealTargets.protein },
            value: n.proteinGrams, colorStyle: proteinCellStyle(maintenanceCalories, macroRanges, n.proteinGrams) },
        { header: healthColumnLabels.fat, metric: { key: 'fat', label: tr("Fat"), unit: 'g', target: mealTargets.fat },
            value: n.fatGrams, colorStyle: fatCellStyle(maintenanceCalories, macroRanges, n.fatGrams) },
        { header: healthColumnLabels.fiber, metric: { key: 'fiber', label: tr("Fiber"), unit: 'g', target: mealTargets.fiber },
            value: fiber, colorStyle: fiberCellStyle(maintenanceCalories, macroRanges, fiber) },
        { header: healthColumnLabels.elevation, metric: { kind: 'elevation', label: tr("Elevation"), unit: 'm' },
            value: elevation, colorStyle: elevationCellStyle(elevation) },
    ];

    const { renderBreakdownTrigger, breakdownDialog } = useBreakdownPreview((metric: SummaryMetric) => {
        if ('key' in metric) return <NutrientContributionDetails nutrition={n} nutrient={metric} />;
        const details = {
            burned: [
                [tr("Cycling"), log.cycling?.caloriesBurned],
                [tr("Running"), log.running?.caloriesBurned],
                [tr("Total"), burned],
            ],
            net: [[tr("Consumed"), n.caloriesConsumed], [tr("Burned"), burned], [tr("Net"), net]],
            elevation: [[tr("Cycling"), elevation]],
        } as const;
        return (
            <Table size="small" aria-label={metric.label}>
                <TableBody>
                    {details[metric.kind].map(([label, amount]) => (
                        <TableRow key={label}>
                            <TableCell component="th" scope="row">{label}</TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                {amount == null ? '—' : `${amount} ${metric.unit}`}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    });

    const renderTrigger = ({ header, metric, value }: SummaryColumn, isHeader: boolean) => {
        const key = 'key' in metric ? metric.key : metric.kind;
        return renderBreakdownTrigger(`${isHeader ? 'header' : 'value'}-${key}`, metric, (triggerProps) => (
            <ButtonBase
                {...triggerProps}
                aria-label={isHeader ? undefined : `${metric.label} · ${value == null ? tr("No data") : `${value} ${metric.unit}`}`}
                sx={{
                    width: '100%',
                    position: 'static',
                    justifyContent: 'center',
                    textAlign: 'center',
                    font: 'inherit',
                    lineHeight: isHeader ? 1.3 : 'inherit',
                    px: 2,
                    py: isHeader ? 0.5 : 0.75,
                    '&::after': { content: '""', position: 'absolute', inset: 0 },
                    '&:hover': { textDecoration: 'underline' },
                    '&.Mui-focusVisible::after': { outline: '2px solid currentColor', outlineOffset: -2 },
                }}
            >
                {isHeader ? header : value == null ? '—' : `${value}${metric.unit === 'g' ? 'g' : ''}`}
            </ButtonBase>
        ));
    };

    return (
        <Box sx={{ minWidth: 0 }}>
            <TableContainer
                sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                }}
            >
                <Table size="small">
                    <TableHead sx={{
                        bgcolor: 'action.selected',
                        '& th': { fontWeight: 700, borderColor: 'divider' },
                    }}>
                        <TableRow>
                            {columns.map((column) => (
                                <TableCell key={column.header} align="center" sx={triggerCellSx}>
                                    {renderTrigger(column, true)}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody sx={{ '& td': { borderBottom: 0 } }}>
                        <TableRow>
                            {columns.map((column) => (
                                <ColoredTableCell key={column.header} align="center" colorStyle={column.colorStyle} sx={triggerCellSx}>
                                    {renderTrigger(column, false)}
                                </ColoredTableCell>
                            ))}
                        </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>
            <Typography variant="caption" align="center" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
                {healthHints.targetFooter(maintenanceCalories, targetFiberGrams)}
            </Typography>
            {breakdownDialog}
        </Box>
    );
}
