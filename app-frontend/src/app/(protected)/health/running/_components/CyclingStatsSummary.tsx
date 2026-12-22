'use client';

import * as React from 'react';

import type { HrZoneBpmLimits } from '../../_types/health-types';
import {
    comparativeCellStyle,
    medianComparativeCellStyle,
    type HealthListStats,
} from '../../_utils/healthListColors';
import { hrZoneBpmCellStyle } from '../../_utils/hrZoneBpm';
import { countInclusiveCalendarDays } from '../../_utils/dateHelpers';
import type { CyclingAggregateStats } from '../_utils/cyclingHelpers';
import { formatTotalSeconds } from '../_utils/cyclingHelpers';
import { healthRunningStatLabels } from '../../_utils/healthUiLabels';
import { HealthStatCard, HealthStatsGrid } from '../../_components/HealthStatSummary';

type Props = {
    stats: CyclingAggregateStats;
    from: string;
    to: string;
    listStats: HealthListStats;
    hrZoneBpm: HrZoneBpmLimits;
};

export default function CyclingStatsSummary({ stats, from, to, listStats, hrZoneBpm }: Props) {
    const ridesValue = React.useMemo(() => {
        const totalDays = countInclusiveCalendarDays(from, to);
        if (totalDays <= 0) {
            return String(stats.rideCount);
        }
        const pct = Math.round((stats.rideCount / totalDays) * 100);
        return `${stats.rideCount} · ${pct}%`;
    }, [stats.rideCount, from, to]);

    return (
        <HealthStatsGrid columns={{ xs: 3, md: 9 }}>
            <HealthStatCard layout="grid" label={healthRunningStatLabels.rides} value={ridesValue} />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.totalKcal}
                value={String(stats.totalCalories)}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.totalKm}
                value={stats.totalKm.toFixed(2)}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.totalElevation}
                value={`${stats.totalElevation} m`}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.movingTime}
                value={formatTotalSeconds(stats.totalMovingSec)}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.totalTime}
                value={formatTotalSeconds(stats.totalRideSec)}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.avgSpeed}
                value={stats.avgSpeedWeighted != null ? String(stats.avgSpeedWeighted) : '—'}
                colorStyle={comparativeCellStyle(
                    stats.avgSpeedWeighted,
                    listStats.avgSpeed.min,
                    listStats.avgSpeed.max,
                    true
                )}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.avgHr}
                value={stats.avgHrWeighted != null ? String(stats.avgHrWeighted) : '—'}
                colorStyle={hrZoneBpmCellStyle(stats.avgHrWeighted, hrZoneBpm)}
            />
            <HealthStatCard
                layout="grid"
                label={healthRunningStatLabels.avgCalMin}
                value={stats.avgCalPerMin != null ? String(stats.avgCalPerMin) : '—'}
                colorStyle={medianComparativeCellStyle(
                    stats.avgCalPerMin,
                    listStats.caloriesPerMin.median,
                    listStats.caloriesPerMin.mad,
                    true
                )}
            />
        </HealthStatsGrid>
    );
}
