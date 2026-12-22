'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Grid from '@mui/material/Grid';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    ScatterController,
    DoughnutController,
    Tooltip,
    Legend,
    Title,
    Filler,
    type ActiveElement,
    type ChartEvent,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Bar, Doughnut, Line, Scatter } from '../../_components/HealthChart';

import HealthGraphCard from '../../graphs/_components/HealthGraphCard';
import { hrZoneDatasetColors } from '../../graphs/_utils/healthGraphData';
import { lerpHex } from '../../_utils/healthListColors';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { healthRouteAggregateLabels, healthRunningRouteGraphLabels } from '../../_utils/healthUiLabels';
import { HR_ZONE_COLORS } from '../../_utils/hrZoneColors';
import { resolveHrZoneIndex } from '../../_utils/hrZoneBpm';
import { asChartData, asChartOptions } from '@/lib/chartjs';
import type { HrZoneBpmLimits } from '../../_types/health-types';
import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import { spanCenter } from '../_utils/routeAggregateMode';
import type { RouteDetailStats } from '../_utils/routeStats';
import {
    buildRouteGraphSeries,
    hasAnyFinite,
    minutesToHm,
    paddedAxisRange,
    timeDeltaMinutes,
} from '../_utils/routeGraphData';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    ScatterController,
    DoughnutController,
    Tooltip,
    Legend,
    Title,
    Filler,
    annotationPlugin
);

type Props = {
    stats: RouteDetailStats;
    aggregateMode: RouteAggregateMode;
    hrZoneBpm: HrZoneBpmLimits;
    onOpenDay: (logDate: string) => void;
};

const graphSize = { xs: 12, md: 4 } as const;
const wideSize = { xs: 12, md: 6 } as const;

const lineOpts = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: { legend: { position: 'top' as const } },
    scales: { y: { beginAtZero: false } },
};

const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: { legend: { position: 'top' as const } },
    scales: { y: { beginAtZero: true } },
};

const stackedBarOpts = {
    ...barOpts,
    scales: {
        x: { stacked: true },
        y: { stacked: true, max: 100, ticks: { callback: (v: number | string) => `${v}%` } },
    },
};

const dualAxisOpts = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: { legend: { position: 'top' as const } },
    scales: {
        y: { type: 'linear' as const, position: 'left' as const, beginAtZero: true },
        y1: {
            type: 'linear' as const,
            position: 'right' as const,
            beginAtZero: true,
            grid: { drawOnChartArea: false },
        },
    },
};

function durationTick(value: number | string): string {
    const n = typeof value === 'string' ? Number(value) : value;
    if (!Number.isFinite(n)) return '';
    return minutesToHm(n);
}

const durationLineOpts = {
    ...lineOpts,
    scales: {
        y: {
            beginAtZero: false,
            ticks: { callback: durationTick },
        },
    },
    plugins: {
        legend: { position: 'top' as const },
        tooltip: {
            callbacks: {
                label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) => {
                    const y = ctx.parsed.y;
                    if (y == null) return `${ctx.dataset.label ?? ''}: —`;
                    return `${ctx.dataset.label ?? ''}: ${minutesToHm(y)}`;
                },
            },
        },
    },
};

const durationStackedOpts = {
    ...barOpts,
    scales: {
        x: { stacked: true },
        y: {
            stacked: true,
            beginAtZero: true,
            ticks: { callback: durationTick },
            title: { display: true, get text() { return tr("Minutes"); } },
        },
    },
    plugins: {
        legend: { position: 'top' as const },
        tooltip: {
            callbacks: {
                label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) => {
                    const y = ctx.parsed.y;
                    if (y == null) return `${ctx.dataset.label ?? ''}: —`;
                    return `${ctx.dataset.label ?? ''}: ${minutesToHm(y)}`;
                },
            },
        },
    },
};

function refLineAnnotation(y: number | null, label: string, yScaleID = 'y') {
    if (y == null || !Number.isFinite(y)) return {};
    return {
        annotation: {
            annotations: {
                ref: {
                    type: 'line' as const,
                    yMin: y,
                    yMax: y,
                    yScaleID,
                    borderColor: '#9e9e9e',
                    borderWidth: 1.5,
                    borderDash: [6, 4],
                    label: {
                        display: true,
                        content: label,
                        position: 'end' as const,
                        backgroundColor: 'rgba(97,97,97,0.9)',
                        color: '#fff',
                    },
                },
            },
        },
    };
}

function mergePlugins<T extends { plugins?: Record<string, unknown> }>(
    base: T,
    extra: Record<string, unknown>
): T {
    return {
        ...base,
        plugins: {
            ...(base.plugins ?? {}),
            ...extra,
        },
    };
}

function openDayOnClick(dates: string[], onOpenDay: (logDate: string) => void) {
    return {
        onClick: (_event: ChartEvent, elements: ActiveElement[]) => {
            const idx = elements[0]?.index;
            if (idx == null) return;
            const date = dates[idx];
            if (date) onOpenDay(date);
        },
        onHover: (event: ChartEvent, elements: ActiveElement[]) => {
            const el = event.native?.target;
            if (el instanceof HTMLElement) {
                el.style.cursor = elements.length > 0 ? 'pointer' : 'default';
            }
        },
    };
}

export default function RouteGraphsCharts({
    stats,
    aggregateMode,
    hrZoneBpm,
    onOpenDay,
}: Props) {
    const series = React.useMemo(() => buildRouteGraphSeries(stats.rides), [stats.rides]);
    const refLabel =
        aggregateMode === 'median'
            ? healthRouteAggregateLabels.median
            : healthRouteAggregateLabels.avg;

    const movingRefMin = React.useMemo(() => {
        const sec = spanCenter(stats.movingSec, aggregateMode);
        return sec == null ? null : Math.round((sec / 60) * 10) / 10;
    }, [stats.movingSec, aggregateMode]);

    const speedRef = spanCenter(stats.avgSpeed, aggregateMode);
    const hrRef = spanCenter(stats.avgHr, aggregateMode);
    const calMinRef = spanCenter(stats.caloriesPerMin, aggregateMode);
    const distanceRef = spanCenter(stats.distanceKm, aggregateMode);

    const deltas = React.useMemo(
        () => timeDeltaMinutes(series.movingMin, movingRefMin),
        [series.movingMin, movingRefMin]
    );

    const pointRadius = series.labels.length <= 8 ? 4 : 2;
    const dayClick = openDayOnClick(series.dates, onOpenDay);
    const zoneColors = hrZoneDatasetColors();

    const avgHrPointColors = series.avgHr.map((bpm) => {
        if (bpm == null || !Number.isFinite(bpm)) return '#9e9e9e';
        return HR_ZONE_COLORS[resolveHrZoneIndex(bpm, hrZoneBpm)];
    });

    const scatterColors = series.scatter.map((_, i) => {
        const t = series.scatter.length <= 1 ? 1 : i / (series.scatter.length - 1);
        return lerpHex('#90caf9', '#0d47a1', t);
    });

    const timeData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Moving"),
                data: series.movingMin,
                borderColor: '#1565c0',
                backgroundColor: 'rgba(21, 101, 192, 0.12)',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
            {
                label: tr("Total"),
                data: series.totalMin,
                borderColor: '#6a1b9a',
                backgroundColor: 'rgba(106, 27, 154, 0.08)',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const deltaData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Δ vs {0} (min)", [refLabel.toLowerCase()]),
                data: deltas,
                backgroundColor: deltas.map((v) =>
                    v == null ? '#e0e0e0' : v <= 0 ? '#66bb6a' : '#ef5350'
                ),
                borderWidth: 0,
            },
        ],
    };

    const speedData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Avg speed"),
                data: series.avgSpeed,
                borderColor: '#1565c0',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
            {
                label: tr("Max speed"),
                data: series.maxSpeed,
                borderColor: '#ef6c00',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const hrData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Avg HR"),
                data: series.avgHr,
                borderColor: '#e65100',
                tension: 0.2,
                spanGaps: true,
                pointRadius: pointRadius + 1,
                pointBackgroundColor: avgHrPointColors,
                pointBorderColor: avgHrPointColors,
            },
            {
                label: tr("Max HR"),
                data: series.maxHr,
                borderColor: '#c62828',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const hrZoneStackData = {
        labels: series.labels,
        datasets: (['z1', 'z2', 'z3', 'z4', 'z5'] as const).map((key, i) => ({
            label: key.toUpperCase(),
            data: series.hrZones[key],
            backgroundColor: zoneColors[i],
            stack: 'zones',
        })),
    };

    const calMinData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Cal/min"),
                data: series.caloriesPerMin,
                borderColor: '#7b1fa2',
                backgroundColor: 'rgba(123, 31, 162, 0.1)',
                tension: 0.2,
                fill: true,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const scatterData = {
        datasets: [
            {
                label: tr("Run"),
                data: series.scatter.map((p) => ({ x: p.x, y: p.y })),
                backgroundColor: scatterColors,
                pointRadius: 5,
                pointHoverRadius: 7,
            },
        ],
    };

    const movingStoppedData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Moving"),
                data: series.movingMin,
                backgroundColor: 'rgba(33, 150, 243, 0.7)',
                stack: 'time',
            },
            {
                label: tr("Stopped"),
                data: series.stoppedMin,
                backgroundColor: 'rgba(158, 158, 158, 0.7)',
                stack: 'time',
            },
        ],
    };

    const ratioData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Moving %"),
                data: series.movingRatioPct,
                borderColor: '#00838f',
                backgroundColor: 'rgba(0, 131, 143, 0.1)',
                tension: 0.2,
                fill: true,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const caloriesData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Burned"),
                data: series.caloriesBurned,
                backgroundColor: 'rgba(46, 125, 50, 0.55)',
                yAxisID: 'y',
            },
            {
                type: 'line' as const,
                label: tr("Cumulative"),
                data: series.cumulativeKcal,
                borderColor: '#1b5e20',
                yAxisID: 'y1',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 0,
                borderWidth: 2,
            },
        ],
    };

    const distanceElevData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Distance (km)"),
                data: series.distanceKm,
                borderColor: '#1565c0',
                yAxisID: 'y',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
            {
                label: tr("Elevation (m)"),
                data: series.elevation,
                borderColor: '#6d4c41',
                yAxisID: 'y1',
                tension: 0.2,
                spanGaps: true,
                pointRadius,
            },
        ],
    };

    const frequencyData = {
        labels: series.monthLabels,
        datasets: [
            {
                label: tr("Runs"),
                data: series.monthCounts,
                backgroundColor: 'rgba(25, 118, 210, 0.65)',
                borderColor: '#1565c0',
                borderWidth: 1,
            },
        ],
    };

    const cumulativeData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Distance (km)"),
                data: series.cumulativeKm,
                borderColor: '#1565c0',
                yAxisID: 'y',
                tension: 0.15,
                spanGaps: true,
                pointRadius: 0,
                borderWidth: 2,
            },
            {
                label: tr("Elevation (m)"),
                data: series.cumulativeElev,
                borderColor: '#6d4c41',
                yAxisID: 'y1',
                tension: 0.15,
                spanGaps: true,
                pointRadius: 0,
                borderWidth: 2,
            },
        ],
    };

    const zoneMix = series.zoneMixAvg;
    const zoneMixData = {
        labels: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
        datasets: [
            {
                data: zoneMix
                    ? [zoneMix.z1, zoneMix.z2, zoneMix.z3, zoneMix.z4, zoneMix.z5]
                    : [],
                backgroundColor: [...HR_ZONE_COLORS],
                borderWidth: 1,
                borderColor: '#fff',
            },
        ],
    };

    const histogramData = {
        labels: series.histogram.labels,
        datasets: [
            {
                label: tr("Runs"),
                data: series.histogram.counts,
                backgroundColor: 'rgba(21, 101, 192, 0.65)',
                borderColor: '#1565c0',
                borderWidth: 1,
            },
        ],
    };

    const timeOpts = mergePlugins(
        { ...durationLineOpts, ...dayClick },
        refLineAnnotation(movingRefMin, refLabel)
    );
    const speedOpts = mergePlugins(
        { ...lineOpts, ...dayClick, scales: { y: { beginAtZero: false, title: { display: true, text: tr("km/h") } } } },
        refLineAnnotation(speedRef, refLabel)
    );
    const hrOpts = mergePlugins(
        { ...lineOpts, ...dayClick, scales: { y: { beginAtZero: false, title: { display: true, text: tr("bpm") } } } },
        refLineAnnotation(hrRef, refLabel)
    );
    const calMinOpts = mergePlugins(
        { ...lineOpts, ...dayClick },
        refLineAnnotation(calMinRef, refLabel)
    );
    const kmRange = paddedAxisRange(series.distanceKm, 5, { floor: 0 });
    const elevRange = paddedAxisRange(series.elevation, 5, { floor: 0 });
    const distanceOpts = mergePlugins(
        {
            ...dualAxisOpts,
            ...dayClick,
            scales: {
                y: {
                    type: 'linear' as const,
                    position: 'left' as const,
                    beginAtZero: false,
                    ...(kmRange ?? {}),
                },
                y1: {
                    type: 'linear' as const,
                    position: 'right' as const,
                    beginAtZero: false,
                    grid: { drawOnChartArea: false },
                    ...(elevRange ?? {}),
                },
            },
        },
        refLineAnnotation(distanceRef, refLabel, 'y')
    );
    const deltaOpts = mergePlugins(
        {
            ...barOpts,
            ...dayClick,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    title: { display: true, text: tr("Minutes vs reference") },
                },
            },
        },
        refLineAnnotation(0, tr("Even"))
    );

    const scatterOpts = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (ctx: { dataIndex: number }) => {
                        const p = series.scatter[ctx.dataIndex];
                        if (!p) return '';
                        return tr("{0}: {1} km/h · {2} bpm", [formatDisplayDate(p.date), p.x, p.y]);
                    },
                },
            },
        },
        scales: {
            x: { title: { display: true, text: tr("Avg speed (km/h)") }, beginAtZero: false },
            y: { title: { display: true, text: tr("Avg HR (bpm)") }, beginAtZero: false },
        },
        onClick: (_event: ChartEvent, elements: ActiveElement[]) => {
            const idx = elements[0]?.index;
            if (idx == null) return;
            const date = series.scatter[idx]?.date;
            if (date) onOpenDay(date);
        },
        onHover: (event: ChartEvent, elements: ActiveElement[]) => {
            const el = event.native?.target;
            if (el instanceof HTMLElement) {
                el.style.cursor = elements.length > 0 ? 'pointer' : 'default';
            }
        },
    };

    const ratioRange = paddedAxisRange(series.movingRatioPct, 5, { floor: 0, ceil: 100 });
    const ratioOpts = {
        ...lineOpts,
        ...dayClick,
        scales: {
            y: {
                beginAtZero: false,
                ...(ratioRange ?? {}),
                ticks: { callback: (v: number | string) => `${v}%` },
            },
        },
    };

    return (
        <Grid container spacing={2}>
            <Grid size={wideSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.time}
                    subtitle={healthRunningRouteGraphLabels.timeSub}
                    empty={!hasAnyFinite(series.movingMin) && !hasAnyFinite(series.totalMin)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyTimed}
                >
                    <Line data={timeData} options={asChartOptions<'line'>(timeOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={wideSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.timeDelta}
                    subtitle={healthRunningRouteGraphLabels.timeDeltaSub(aggregateMode)}
                    empty={!hasAnyFinite(deltas)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyTimed}
                >
                    <Bar data={deltaData} options={asChartOptions<'bar'>(deltaOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.speed}
                    subtitle={healthRunningRouteGraphLabels.speedSub}
                    empty={!hasAnyFinite(series.avgSpeed) && !hasAnyFinite(series.maxSpeed)}
                    emptyMessage={healthRunningRouteGraphLabels.emptySpeed}
                >
                    <Line data={speedData} options={asChartOptions<'line'>(speedOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.heartRate}
                    subtitle={healthRunningRouteGraphLabels.heartRateSub}
                    empty={!hasAnyFinite(series.avgHr) && !hasAnyFinite(series.maxHr)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyHr}
                >
                    <Line data={hrData} options={asChartOptions<'line'>(hrOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.hrZones}
                    subtitle={healthRunningRouteGraphLabels.hrZonesSub}
                    empty={
                        !hasAnyFinite(series.hrZones.z1)
                        && !hasAnyFinite(series.hrZones.z2)
                        && !hasAnyFinite(series.hrZones.z3)
                        && !hasAnyFinite(series.hrZones.z4)
                        && !hasAnyFinite(series.hrZones.z5)
                    }
                    emptyMessage={healthRunningRouteGraphLabels.emptyZones}
                >
                    <Bar data={hrZoneStackData} options={asChartOptions<'bar'>({ ...stackedBarOpts, ...dayClick })} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.calMin}
                    subtitle={healthRunningRouteGraphLabels.calMinSub}
                    empty={!hasAnyFinite(series.caloriesPerMin)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyCalories}
                >
                    <Line data={calMinData} options={asChartOptions<'line'>(calMinOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.hrVsSpeed}
                    subtitle={healthRunningRouteGraphLabels.hrVsSpeedSub}
                    empty={series.scatter.length === 0}
                    emptyMessage={healthRunningRouteGraphLabels.emptyScatter}
                >
                    <Scatter data={scatterData} options={asChartOptions<'scatter'>(scatterOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.movingStopped}
                    subtitle={healthRunningRouteGraphLabels.movingStoppedSub}
                    empty={!hasAnyFinite(series.movingMin) && !hasAnyFinite(series.stoppedMin)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyTimed}
                >
                    <Bar
                        data={movingStoppedData}
                        options={asChartOptions<'bar'>({ ...durationStackedOpts, ...dayClick })}
                    />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.movingRatio}
                    subtitle={healthRunningRouteGraphLabels.movingRatioSub}
                    empty={!hasAnyFinite(series.movingRatioPct)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyTimed}
                >
                    <Line data={ratioData} options={asChartOptions<'line'>(ratioOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.calories}
                    subtitle={healthRunningRouteGraphLabels.caloriesSub}
                    empty={!hasAnyFinite(series.caloriesBurned)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyCalories}
                >
                    <Bar
                        data={asChartData<'bar'>(caloriesData)}
                        options={asChartOptions<'bar'>({ ...dualAxisOpts, ...dayClick })}
                    />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.distanceElev}
                    subtitle={healthRunningRouteGraphLabels.distanceElevSub}
                    empty={!hasAnyFinite(series.distanceKm) && !hasAnyFinite(series.elevation)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyDistance}
                >
                    <Line data={distanceElevData} options={asChartOptions<'line'>(distanceOpts)} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.frequency}
                    subtitle={healthRunningRouteGraphLabels.frequencySub}
                    empty={series.monthCounts.every((n) => n === 0)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyTimed}
                >
                    <Bar
                        data={frequencyData}
                        options={asChartOptions<'bar'>({
                            ...barOpts,
                            plugins: { legend: { display: false } },
                            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                        })}
                    />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.cumulative}
                    subtitle={healthRunningRouteGraphLabels.cumulativeSub}
                    empty={!hasAnyFinite(series.cumulativeKm) && !hasAnyFinite(series.cumulativeElev)}
                    emptyMessage={healthRunningRouteGraphLabels.emptyDistance}
                >
                    <Line
                        data={cumulativeData}
                        options={asChartOptions<'line'>({ ...dualAxisOpts, ...dayClick })}
                    />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.zoneMix}
                    subtitle={healthRunningRouteGraphLabels.zoneMixSub}
                    empty={zoneMix == null}
                    emptyMessage={healthRunningRouteGraphLabels.emptyZones}
                >
                    <Doughnut
                        data={zoneMixData}
                        options={asChartOptions<'doughnut'>({
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { position: 'right' },
                                tooltip: {
                                    callbacks: {
                                        label: (ctx: { label: string; parsed: number }) =>
                                            `${ctx.label}: ${ctx.parsed}%`,
                                    },
                                },
                            },
                        })}
                    />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthRunningRouteGraphLabels.histogram}
                    subtitle={healthRunningRouteGraphLabels.histogramSub}
                    empty={series.histogram.counts.length === 0}
                    emptyMessage={healthRunningRouteGraphLabels.emptyHistogram}
                >
                    <Bar
                        data={histogramData}
                        options={asChartOptions<'bar'>({
                            ...barOpts,
                            plugins: { legend: { display: false } },
                            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                        })}
                    />
                </HealthGraphCard>
            </Grid>
        </Grid>
    );
}
