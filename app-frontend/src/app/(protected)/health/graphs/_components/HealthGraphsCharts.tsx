'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import { Tab, Tabs, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Tooltip,
    Legend,
    Title,
    Filler,
} from 'chart.js';
import { Bar, Line } from '../../_components/HealthChart';

import type { DailyLogDto, ExerciseKind } from '../../_types/health-types';
import {
    balanceBarColors,
    buildChronologicalSeries,
    buildExerciseChartSeries,
    hasAnyNumeric,
    hasExerciseInRange,
    hrZoneDatasetColors,
} from '../_utils/healthGraphData';
import { healthGraphLabels } from '../../_utils/healthUiLabels';
import HealthGraphCard from './HealthGraphCard';
import { asChartData, asChartOptions } from '@/lib/chartjs';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Tooltip,
    Legend,
    Title,
    Filler
);

type GraphTab = 'main' | 'nutrition' | 'cycling' | 'running';

type Props = {
    logs: DailyLogDto[];
    maintenanceCalories: number;
    targetFiberGrams: number;
};

const EXERCISE_COPY = {
    cycling: {
        distance: healthGraphLabels.cyclingDistance,
        get distanceEmpty() { return tr("No cycling data in this range."); },
        heart: healthGraphLabels.heartRate,
        zones: healthGraphLabels.hrZones,
        zonesSub: healthGraphLabels.hrZonesSub,
        intensity: healthGraphLabels.rideIntensity,
        intensitySub: healthGraphLabels.rideIntensitySub,
        get intensityEmpty() { return tr("No ride metrics in this range."); },
    },
    running: {
        distance: healthGraphLabels.runningDistance,
        get distanceEmpty() { return tr("No running data in this range."); },
        heart: healthGraphLabels.heartRateRuns,
        zones: healthGraphLabels.hrZonesRun,
        zonesSub: healthGraphLabels.hrZonesRunSub,
        intensity: healthGraphLabels.runIntensity,
        intensitySub: healthGraphLabels.runIntensitySub,
        get intensityEmpty() { return tr("No run metrics in this range."); },
    },
} as const;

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

export default function HealthGraphsCharts({
    logs,
    maintenanceCalories,
    targetFiberGrams,
}: Props) {
    const series = React.useMemo(
        () => buildChronologicalSeries(logs, maintenanceCalories),
        [logs, maintenanceCalories]
    );

    const { labels } = series;
    const [tab, setTab] = React.useState<GraphTab>('main');
    const maintenanceLine = labels.map(() => maintenanceCalories);
    const fiberTargetLine = labels.map(() => targetFiberGrams);
    const zeroLine = labels.map(() => 0);

    const calorieLineData = {
        labels,
        datasets: [
            {
                label: tr("Consumed"),
                data: series.consumed,
                borderColor: '#1565c0',
                backgroundColor: 'rgba(21, 101, 192, 0.12)',
                tension: 0.2,
                fill: false,
                pointRadius: 2,
            },
            {
                label: tr("Burned"),
                data: series.burned,
                borderColor: '#2e7d32',
                backgroundColor: 'rgba(46, 125, 50, 0.12)',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
            },
            {
                label: tr("Net"),
                data: series.net,
                borderColor: '#6a1b9a',
                backgroundColor: 'rgba(106, 27, 154, 0.08)',
                tension: 0.2,
                pointRadius: 2,
            },
            {
                label: tr("Maintenance"),
                data: maintenanceLine,
                borderColor: '#9e9e9e',
                borderDash: [6, 4],
                pointRadius: 0,
                borderWidth: 1.5,
            },
        ],
    };

    const balanceBarData = {
        labels,
        datasets: [
            {
                label: tr("Balance (net − maintenance)"),
                data: series.balance,
                backgroundColor: balanceBarColors(series.net, maintenanceCalories),
                borderWidth: 0,
            },
        ],
    };

    const balanceLineData = {
        labels,
        datasets: [
            {
                label: tr("Balance"),
                data: series.balance,
                borderColor: '#5d4037',
                backgroundColor: 'rgba(93, 64, 55, 0.1)',
                tension: 0.2,
                fill: true,
                pointRadius: 2,
            },
            {
                label: tr("At maintenance"),
                data: zeroLine,
                borderColor: '#9e9e9e',
                borderDash: [4, 4],
                pointRadius: 0,
                borderWidth: 1,
            },
        ],
    };

    const weightLineData = {
        labels,
        datasets: [
            {
                label: tr("Weight (kg)"),
                data: series.weight,
                borderColor: '#00838f',
                backgroundColor: 'rgba(0, 131, 143, 0.1)',
                tension: 0.25,
                fill: true,
                spanGaps: true,
                pointRadius: 3,
            },
        ],
    };

    const macroLineData = {
        labels,
        datasets: [
            {
                label: tr("Fat (g)"),
                data: series.fat,
                borderColor: '#f9a825',
                tension: 0.2,
                pointRadius: 2,
            },
            {
                label: tr("Protein (g)"),
                data: series.protein,
                borderColor: '#d32f2f',
                tension: 0.2,
                pointRadius: 2,
            },
            {
                label: tr("Carbs (g)"),
                data: series.carbs,
                borderColor: '#1976d2',
                tension: 0.2,
                pointRadius: 2,
            },
        ],
    };

    const fiberBarData = {
        labels,
        datasets: [
            {
                label: tr("Fiber (g)"),
                data: series.fiber,
                backgroundColor: 'rgba(76, 175, 80, 0.65)',
                borderColor: '#388e3c',
                borderWidth: 1,
            },
            {
                label: tr("Target"),
                type: 'line' as const,
                data: fiberTargetLine,
                borderColor: '#ff6f00',
                borderDash: [5, 3],
                pointRadius: 0,
                borderWidth: 2,
            },
        ],
    };

    if (logs.length === 0) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    py: 4,
                    textAlign: 'center'
                }}>
                {healthGraphLabels.emptyRange}
            </Typography>
        );
    }

    const graphSize = { xs: 12, md: 4 } as const;

    return (
        <>
        <Tabs
            value={tab}
            onChange={(_, value: GraphTab) => setTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mb: 2, minHeight: 40, '& .MuiTab-root': { minHeight: 48 } }}
        >
            <Tab
                value="main"
                label={tr("Main")}
                icon={<MonitorHeartOutlinedIcon fontSize="small" />}
                iconPosition="start"
            />
            <Tab
                value="nutrition"
                label={tr("Nutrition")}
                icon={<RestaurantMenuOutlinedIcon fontSize="small" />}
                iconPosition="start"
            />
            <Tab
                value="cycling"
                label={tr("Cycling")}
                icon={<DirectionsBikeOutlinedIcon fontSize="small" />}
                iconPosition="start"
            />
            <Tab
                value="running"
                label={tr("Running")}
                icon={<DirectionsRunOutlinedIcon fontSize="small" />}
                iconPosition="start"
            />
        </Tabs>
        <Grid container spacing={2}>
            {tab === 'main' && (
            <>
            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthGraphLabels.calories}
                    subtitle={healthGraphLabels.caloriesSub}
                >
                    <Line data={calorieLineData} options={lineOpts} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthGraphLabels.balance}
                    subtitle={healthGraphLabels.balanceSub}
                >
                    <Bar data={balanceBarData} options={{ ...barOpts, plugins: { legend: { display: false } } }} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard title={healthGraphLabels.balanceTrend}>
                    <Line data={balanceLineData} options={lineOpts} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthGraphLabels.weight}
                    empty={!hasAnyNumeric(series.weight)}
                    emptyMessage={tr("No weight entries in this range.")}
                >
                    <Line data={weightLineData} options={lineOpts} />
                </HealthGraphCard>
            </Grid>
            </>
            )}

            {tab === 'nutrition' && (
            <>
            <Grid size={graphSize}>
                <HealthGraphCard title={healthGraphLabels.macros} subtitle={healthGraphLabels.macrosSub}>
                    <Line data={macroLineData} options={lineOpts} />
                </HealthGraphCard>
            </Grid>

            <Grid size={graphSize}>
                <HealthGraphCard
                    title={healthGraphLabels.fiber}
                    subtitle={healthGraphLabels.fiberSub(targetFiberGrams)}
                >
                    <Bar data={asChartData<'bar'>(fiberBarData)} options={asChartOptions<'bar'>(barOpts)} />
                </HealthGraphCard>
            </Grid>
            </>
            )}

            {(tab === 'cycling' || tab === 'running') && (
                <ExerciseGraphGrid logs={logs} kind={tab} graphSize={graphSize} />
            )}
        </Grid>
        </>
    );
}

function ExerciseGraphGrid({
    logs,
    kind,
    graphSize,
}: {
    logs: DailyLogDto[];
    kind: ExerciseKind;
    graphSize: { xs: number; md: number };
}) {
    const copy = EXERCISE_COPY[kind];
    const series = React.useMemo(() => buildExerciseChartSeries(logs, kind), [logs, kind]);
    const zoneColors = hrZoneDatasetColors();
    const showExercise = hasExerciseInRange(logs, kind);

    const distanceData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Distance (km)"),
                data: series.distanceKm,
                borderColor: '#1565c0',
                yAxisID: 'y',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
            },
            {
                label: tr("Elevation (m)"),
                data: series.elevation,
                borderColor: '#6d4c41',
                yAxisID: 'y1',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
            },
        ],
    };

    const hrLineData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Avg HR"),
                data: series.avgHr,
                borderColor: '#e65100',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
            },
            {
                label: tr("Max HR"),
                data: series.maxHr,
                borderColor: '#c62828',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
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
            spanGaps: false,
        })),
    };

    const intensityData = {
        labels: series.labels,
        datasets: [
            {
                label: tr("Moving (min)"),
                data: series.movingMin,
                backgroundColor: 'rgba(33, 150, 243, 0.55)',
                yAxisID: 'y',
            },
            {
                label: tr("Cal/min"),
                data: series.caloriesPerMin,
                type: 'line' as const,
                borderColor: '#7b1fa2',
                yAxisID: 'y1',
                tension: 0.2,
                spanGaps: true,
                pointRadius: 2,
            },
        ],
    };

    return (
        <>
            <Grid size={graphSize}>
                <HealthGraphCard
                    title={copy.distance}
                    empty={!showExercise}
                    emptyMessage={copy.distanceEmpty}
                >
                    <Line data={distanceData} options={dualAxisOpts} />
                </HealthGraphCard>
            </Grid>
            <Grid size={graphSize}>
                <HealthGraphCard
                    title={copy.heart}
                    empty={!hasAnyNumeric(series.avgHr) && !hasAnyNumeric(series.maxHr)}
                    emptyMessage={tr("No HR data in this range.")}
                >
                    <Line data={hrLineData} options={lineOpts} />
                </HealthGraphCard>
            </Grid>
            <Grid size={graphSize}>
                <HealthGraphCard
                    title={copy.zones}
                    subtitle={copy.zonesSub}
                    empty={!hasAnyNumeric(series.hrZones.z1)}
                    emptyMessage={tr("No zone breakdown in this range.")}
                >
                    <Bar data={hrZoneStackData} options={stackedBarOpts} />
                </HealthGraphCard>
            </Grid>
            <Grid size={graphSize}>
                <HealthGraphCard
                    title={copy.intensity}
                    subtitle={copy.intensitySub}
                    empty={!hasAnyNumeric(series.movingMin) && !hasAnyNumeric(series.caloriesPerMin)}
                    emptyMessage={copy.intensityEmpty}
                >
                    <Bar data={asChartData<'bar'>(intensityData)} options={asChartOptions<'bar'>(dualAxisOpts)} />
                </HealthGraphCard>
            </Grid>
        </>
    );
}
