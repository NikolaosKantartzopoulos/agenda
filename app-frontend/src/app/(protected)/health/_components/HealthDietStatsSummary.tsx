'use client';

import type { MacroRangeDto } from '../_types/health-types';
import {
    balanceCellStyle,
    burnedCellStyle,
    carbsCellStyle,
    consumedCellStyle,
    fatCellStyle,
    fiberCellStyle,
    netCellStyle,
    proteinCellStyle,
} from '../_utils/healthColors';
import type { HealthDietAggregateStats } from '../_utils/healthDietStats';
import { formatDietStatValue } from '../_utils/healthDietStats';
import { avgWeightStatColorStyle, type HealthListStats } from '../_utils/healthListColors';
import { healthDietStatLabels } from '../_utils/healthUiLabels';
import { HealthStatCard, HealthStatsRow } from './HealthStatSummary';

type Props = {
    stats: HealthDietAggregateStats;
    maintenanceCalories: number;
    macroRanges: MacroRangeDto[];
    listStats: HealthListStats;
};

export default function HealthDietStatsSummary({
    stats,
    maintenanceCalories,
    macroRanges,
    listStats,
}: Props) {
    return (
        <HealthStatsRow>
            <HealthStatCard label={healthDietStatLabels.logs} value={String(stats.logCount)} />
            <HealthStatCard
                label={healthDietStatLabels.avgConsumed}
                value={formatDietStatValue(stats.avgConsumed)}
                colorStyle={consumedCellStyle(stats.avgConsumed ?? 0, maintenanceCalories)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgBurned}
                value={formatDietStatValue(stats.avgBurned)}
                colorStyle={burnedCellStyle(stats.avgBurned)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgNet}
                value={formatDietStatValue(stats.avgNet)}
                colorStyle={netCellStyle(stats.avgNet ?? 0, maintenanceCalories)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgBalance}
                value={formatDietStatValue(stats.avgBalance)}
                colorStyle={balanceCellStyle(stats.avgBalance ?? 0)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgWeight}
                value={formatDietStatValue(stats.avgWeight, 1)}
                colorStyle={avgWeightStatColorStyle(
                    stats.avgWeight,
                    stats.lastWeight,
                    listStats.weight.min,
                    listStats.weight.max
                )}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgCarbs}
                value={formatDietStatValue(stats.avgCarbs, 1)}
                colorStyle={carbsCellStyle(maintenanceCalories, macroRanges, stats.avgCarbs ?? 0)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgProtein}
                value={formatDietStatValue(stats.avgProtein, 1)}
                colorStyle={proteinCellStyle(
                    maintenanceCalories,
                    macroRanges,
                    stats.avgProtein ?? 0
                )}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgFat}
                value={formatDietStatValue(stats.avgFat, 1)}
                colorStyle={fatCellStyle(maintenanceCalories, macroRanges, stats.avgFat ?? 0)}
            />
            <HealthStatCard
                label={healthDietStatLabels.avgFiber}
                value={formatDietStatValue(stats.avgFiber, 1)}
                colorStyle={fiberCellStyle(maintenanceCalories, macroRanges, stats.avgFiber ?? 0)}
            />
        </HealthStatsRow>
    );
}
