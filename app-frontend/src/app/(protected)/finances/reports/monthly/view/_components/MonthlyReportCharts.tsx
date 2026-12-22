'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
} from '@mui/material';
import { Bar, Line } from '@/components/AppChart';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend,
    type ScriptableContext,
    type ScriptableLineSegmentContext,
    type TooltipItem,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend,
    annotationPlugin
);

import {
    stackedExpenseByCategory,
    incomeGuideDataset,
    netPerMonthSeries,
    topCategoriesSeries,
    columnsForReport,
    rowPeriodKey,
} from '@/lib/logic-utils/utils/monthly-report-transforms';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import type { MonthlyReportDto } from '@/app/(protected)/finances/_types/monthly-report-types';

const NET_POS = '#2e7d32';
const NET_NEG = '#c62828';

type CategoryBarDataset = {
    type?: 'bar';
    label: string;
    data: number[];
    stack?: string;
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    order?: number;
};

export function MonthlyReportCharts({
    report,
    collapseBase,
    moneyFormatter,
}: {
    report: MonthlyReportDto;
    collapseBase: boolean;
    moneyFormatter: Intl.NumberFormat;
}) {
    const { categories, subcategories, entries, categoryById, subcategoryById } = useFinances();

    const columns = React.useMemo(() => columnsForReport(report), [report]);
    const periodKeys = React.useMemo(() => columns.map((column) => column.key), [columns]);
    const chronologicalLabels = React.useMemo(() => columns.map((column) => column.header), [columns]);

    const periodIndex = React.useMemo(() => {
        const index = new Map<string, number>();
        periodKeys.forEach((key, i) => index.set(key, i));
        return index;
    }, [periodKeys]);

    const alignData = React.useCallback((oldLabels: string[], oldData: number[]) => {
        const aligned = new Array(periodKeys.length).fill(0);
        oldLabels.forEach((label, i) => {
            const targetIdx = periodIndex.get(label);
            if (targetIdx !== undefined) aligned[targetIdx] = oldData[i];
        });
        return aligned;
    }, [periodKeys, periodIndex]);

    // Color & ID Helpers
    const getFirstCategoryIdFromDisplayName = React.useCallback(
        (displayName?: string | null) =>
            displayName
                ? categories.find((c) => c.categoryDisplayName === displayName)?.categoryId ?? null
                : null,
        [categories]
    );

    const colorForCategory = React.useCallback(
        (categoryId?: string | null) =>
            categoryId ? categoryById[categoryId]?.effectiveHexColor ?? undefined : undefined,
        [categoryById]
    );

    const colorForSubcategory = React.useCallback(
        (subcategoryId?: string | null) =>
            subcategoryId ? subcategoryById[subcategoryId]?.subcategoryEffectiveHexColor ?? undefined : undefined,
        [subcategoryById]
    );

    // Data Preparation
    const perYearSubcatsByCatName = React.useMemo(() => {
        const map: Record<string, Set<string>> = {};
        for (const entry of entries) {
            if (entry.frequency === 'PER_YEAR' && entry.categoryTransactionType === 'EXPENSE') {
                (map[entry.categoryDisplayName!] ||= new Set()).add(entry.subcategoryDisplayName!);
            }
        }
        return map;
    }, [entries]);

    // expenses chart data
    const exp = React.useMemo(() => {
        const raw = stackedExpenseByCategory(report);
        return {
            ...raw,
            labels: chronologicalLabels,
            datasets: (raw.datasets || []).map((ds: CategoryBarDataset) => ({
                ...ds,
                data: alignData(raw.labels, ds.data)
            }))
        };
    }, [report, chronologicalLabels, alignData]);

    const labels = chronologicalLabels;

    const rawGuide = incomeGuideDataset(report, labels);
    const guideY = rawGuide?.data?.[0] ? Number(rawGuide.data[0]) : null;

    const baseByCategoryPerMonth = React.useMemo(() => {
        const res: Record<string, number[]> = {};
        for (const catName of Object.keys(perYearSubcatsByCatName)) {
            res[catName] = new Array(labels.length).fill(0);
        }
        for (const row of report.expenses ?? []) {
            const targetIdx = periodIndex.get(rowPeriodKey(row));
            if (targetIdx === undefined) continue;

            const perYearSet = perYearSubcatsByCatName[row.category];
            if (perYearSet?.has(row.subcategory)) {
                res[row.category][targetIdx] += Number(row.value || 0);
            }
        }
        return res;
    }, [report.expenses, labels.length, perYearSubcatsByCatName, periodIndex]);

    const baseBarFromPerYear = React.useMemo(() => {
        const totalBase = new Array(labels.length).fill(0);
        Object.values(baseByCategoryPerMonth).forEach(arr => arr.forEach((v, i) => totalBase[i] += v));
        return totalBase.some(v => v > 0) ? {
            type: 'bar' as const,
            label: tr("Base expenses"),
            data: totalBase,
            stack: 'total',
            backgroundColor: '#616161',
            borderColor: '#616161',
            borderWidth: 1,
            order: 1,
        } : null;
    }, [baseByCategoryPerMonth, labels.length]);

    const barDatasets = React.useMemo(() => {
        const sortByTotal = (datasets: CategoryBarDataset[]) => [...datasets].sort((a, b) =>
            b.data.reduce((s, v) => s + (+v || 0), 0) - a.data.reduce((s, v) => s + (+v || 0), 0)
        );

        let datasets: CategoryBarDataset[] = exp.datasets || [];
        if (collapseBase) {
            datasets = datasets.map((ds) => {
                const baseArr = baseByCategoryPerMonth[ds.label];
                if (!baseArr) return ds;
                return { ...ds, data: ds.data.map((v, i) => Math.max(0, Number(v || 0) - Number(baseArr[i] || 0))) };
            });
            if (baseBarFromPerYear) datasets = [baseBarFromPerYear, ...datasets];
        }

        return sortByTotal(datasets).map(ds => {
            const catId = getFirstCategoryIdFromDisplayName(ds.label);
            const color = ds.label === tr("Base expenses") ? '#616161' : colorForCategory(catId);
            return { ...ds, type: 'bar' as const, stack: 'total', backgroundColor: color, borderColor: color, borderWidth: 1, order: 1 };
        });
    }, [exp.datasets, collapseBase, baseByCategoryPerMonth, baseBarFromPerYear, colorForCategory, getFirstCategoryIdFromDisplayName]);

    const monthTotals = React.useMemo(() => {
        const totals = new Array(labels.length).fill(0);
        barDatasets.forEach(ds => ds.data.forEach((v, i) => totals[i] += Number(v || 0)));
        return totals;
    }, [barDatasets, labels.length]);

    const labelsWithTotals = React.useMemo(
        () => labels.map((label, index) => [label, `€${moneyFormatter.format(monthTotals[index])}`]),
        [labels, monthTotals, moneyFormatter],
    );
    const valueTicks = {
        precision: moneyFormatter.resolvedOptions().maximumFractionDigits,
        callback: (value: string | number) => moneyFormatter.format(Number(value)),
    };
    const amountTooltip = (axis: 'x' | 'y') => ({ dataset, parsed }: TooltipItem<'bar'>) =>
        `${dataset.label ? `${dataset.label}: ` : ''}${moneyFormatter.format(parsed[axis] ?? 0)}`;

    // Prepare Net Chart (Reordered)
    const netColored = React.useMemo(() => {
        const rawNet = netPerMonthSeries(report);
        const alignedData = alignData(rawNet.labels, rawNet.datasets[0].data);
        return {
            labels: chronologicalLabels,
            datasets: [{
                ...rawNet.datasets[0],
                data: alignedData,
                borderWidth: 3,
                tension: 0.2,
                pointRadius: 3,
                pointBackgroundColor: (ctx: ScriptableContext<'line'>) => (Number(ctx.raw ?? 0) >= 0 ? NET_POS : NET_NEG),
                segment: { borderColor: (ctx: ScriptableLineSegmentContext) => ((ctx.p1.parsed.y ?? 0) >= 0 ? NET_POS : NET_NEG) },
            }]
        };
    }, [report, chronologicalLabels, alignData]);

    const topRaw = topCategoriesSeries(report);
    const top = { ...topRaw, datasets: topRaw.datasets.map((ds: CategoryBarDataset) => ({
            ...ds,
            backgroundColor: ds.data.map((_, i) => colorForCategory(getFirstCategoryIdFromDisplayName(topRaw.labels[i]))),
        }))};

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 1, overflowX: 'hidden' }}>
            <Box
                sx={{
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' },
                    alignItems: 'stretch',
                }}
            >
                <Box sx={{ height: { xs: 380, md: 360 }, width: '100%', minWidth: 0 }}>
                    <Bar
                        data={{ labels: labelsWithTotals, datasets: barDatasets }}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            interaction: { mode: 'index', intersect: false },
                            scales: { x: { stacked: true }, y: { stacked: true, ticks: valueTicks } },
                            plugins: {
                                title: { display: true, text: tr("Expenses by category (stacked)") },
                                tooltip: { callbacks: { label: amountTooltip('y') } },
                                annotation: guideY != null ? {
                                    annotations: {
                                        incomeGuide: {
                                            type: 'line', yMin: guideY, yMax: guideY, borderColor: '#000', borderWidth: 2,
                                            label: { display: false, content: tr("Income guide"), position: 'end' }
                                            // label: { display: true, content: 'Income guide', position: 'end' }
                                        }
                                    }
                                } : {}
                            }
                        }}
                    />
                </Box>
                <Box sx={{ height: { xs: 300, md: 360 }, width: '100%', minWidth: 0 }}>
                    <Bar data={top} options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        indexAxis: 'y',
                        scales: { x: { ticks: valueTicks } },
                        plugins: {
                            title: { display: true, text: tr("Top expense categories") },
                            tooltip: { callbacks: { label: amountTooltip('x') } },
                        },
                    }} />
                </Box>
            </Box>
        </Box>
    );
}
