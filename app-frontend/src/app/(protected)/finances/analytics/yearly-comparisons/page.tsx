'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Bar, Line } from '@/components/AppChart';
import {
    Chart as ChartJS,
    BarElement,
    CategoryScale,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip as ChartTooltip,
    Legend,
    Title,
} from 'chart.js';
import {
    Alert,
    Box,
    Button,
    Stack,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { chartMonthShortLabels } from '@/i18n/formatters';
import { useI18n } from '@/i18n/I18nProvider';
import { useYearlyExpenseAverages } from './useYearlyExpenseAverages';
import { totalsExpensesByMonth, useYearlyComparisons } from './useYearlyComparisons';
import YearlyComparisonsSettings from './_components/YearlyComparisonsSettings';
import YearlyComparisonsYearToolbar from './_components/YearlyComparisonsYearToolbar';
import YearlyExpenseTables, { type YearlyExpenseTableExport } from './_components/YearlyExpenseTables';
import LoadingSpinner from '@/components/LoadingSpinner';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesPageShell';
import { asChartOptions } from '@/lib/chartjs';
import { splitIncomeExpenses } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference, useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';
import {
    DEFAULT_AVERAGE_MONTHS, FULL_YEAR_MONTH_RANGE, includesComparisonMonth, isAverageMonthsByYear, isComparisonMonthRange,
    type AverageMonthsByYear,
} from './_utils/yearly-expenses';
import { downloadJson } from './_utils/download-json';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ChartTooltip, Legend, Title);

const CATEGORY_FALLBACK_COLORS = [
    '#1976d2',
    '#d32f2f',
    '#2e7d32',
    '#ed6c02',
    '#7b1fa2',
    '#00838f',
    '#6d4c41',
    '#455a64',
    '#c2185b',
    '#689f38',
];

type CategoryMonthlyTotal = {
    year: number;
    monthNumber: number;
    category: string;
    value: number;
};

function colorForYear(year: number, index: number): string {
    const hues = [210, 25, 145, 85, 320, 175, 55, 265];
    const hash = hues[index % hues.length];
    const subcategory = 55 + (year % 7);
    const label2 = 42 + (index % 3) * 6;
    return `hsl(${hash} ${subcategory}% ${label2}%)`;
}

function categoryFallbackColor(index: number): string {
    return CATEGORY_FALLBACK_COLORS[index % CATEGORY_FALLBACK_COLORS.length];
}

export default function YearlyComparisonsPage() {
    const theme = useTheme();
    const { locale } = useI18n();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { categories, categoryById } = useFinances();
    const {
        activeTeamId,
        budgetYears,
        selectedYears,
        toggleYear,
        selectAllYears,
        clearYears,
        reportsByYear,
        yearErrors,
        loadError,
        dismissLoadError,
        loadingList,
        loadingCharts,
    } = useYearlyComparisons();
    const [showCategoryInfo, setShowCategoryInfo] = useStoredBooleanPreference(
        PREF_KEYS.financesYearlyComparisonsShowCategoryInfo,
        true
    );
    const [hideDecimals, setHideDecimals] = useStoredBooleanPreference(
        PREF_KEYS.financesReportsHideDecimals,
        true,
    );
    const [categoryTotalsOnly, setCategoryTotalsOnly] = useStoredBooleanPreference(
        PREF_KEYS.financesYearlyComparisonsCategoryTotalsOnly,
        false,
    );
    const [hideMonthColumns, setHideMonthColumns] = useStoredBooleanPreference(
        PREF_KEYS.financesYearlyComparisonsHideMonthColumns,
        false,
    );
    const chartNumberFormat = React.useMemo(
        () => new Intl.NumberFormat(intlLocale(locale), hideDecimals ? { maximumFractionDigits: 0 } : undefined),
        [locale, hideDecimals],
    );
    const [averageMonthsByYear, setAverageMonthsByYear] = useStoredJsonPreference<AverageMonthsByYear>(
        PREF_KEYS.financesYearlyComparisonsAverageMonthsByYear,
        {},
        isAverageMonthsByYear,
    );
    const [monthRange, setMonthRange] = useStoredJsonPreference(
        PREF_KEYS.financesYearlyComparisonsMonthRange,
        FULL_YEAR_MONTH_RANGE,
        isComparisonMonthRange,
    );
    const { startMonth, endMonth } = monthRange;
    const monthCount = endMonth - startMonth + 1;
    const isFullYear = monthCount === DEFAULT_AVERAGE_MONTHS;
    const monthLabels = React.useMemo(
        () => chartMonthShortLabels(locale).slice(startMonth - 1, endMonth),
        [locale, startMonth, endMonth],
    );
    const subtitle = tr("Compare total monthly expenses across calendar years, using the same engine as the monthly report wizard (January–December per year).");

    const sortedSelectedYears = React.useMemo(
        () => [...selectedYears].sort((a, b) => a - b),
        [selectedYears]
    );

    const chartYears = React.useMemo(() => {
        return sortedSelectedYears.filter((y) => reportsByYear[y] != null);
    }, [sortedSelectedYears, reportsByYear]);

    const averages = useYearlyExpenseAverages(loadingCharts || !isFullYear ? [] : chartYears, averageMonthsByYear);
    const expenseTables = React.useRef<YearlyExpenseTableExport>(null);

    const lineData = React.useMemo(() => {
        return {
            labels: monthLabels,
            datasets: chartYears.map((year, idx) => {
                const report = reportsByYear[year]!;
                const data = totalsExpensesByMonth(report).slice(startMonth - 1, endMonth);
                const category = colorForYear(year, idx);
                return {
                    label: String(year),
                    data,
                    borderColor: category,
                    backgroundColor: category,
                    tension: 0.15,
                    fill: false,
                    pointRadius: 3,
                    pointHoverRadius: 5,
                    borderWidth: 2,
                };
            }),
        };
    }, [chartYears, reportsByYear, monthLabels, startMonth, endMonth]);

    const categoryColorByName = React.useMemo(() => {
        const map = new Map<string, string>();
        categories.forEach((category) => {
            const color = categoryById[category.categoryId]?.effectiveHexColor ?? category.effectiveHexColor;
            if (category.categoryDisplayName && color) {
                map.set(category.categoryDisplayName, color);
            }
        });
        return map;
    }, [categories, categoryById]);

    const categoryMonthlyTotals = React.useMemo<CategoryMonthlyTotal[]>(() => {
        const totals = new Map<string, CategoryMonthlyTotal>();

        chartYears.forEach((year) => {
            const report = reportsByYear[year];
            if (!report) return;

            const { expenses } = splitIncomeExpenses(report.expenses);
            expenses.forEach((row) => {
                if (!includesComparisonMonth(monthRange, row.monthNumber)) return;

                const key = `${year}\t${row.monthNumber}\t${row.category}`;
                const current = totals.get(key) ?? {
                    year,
                    monthNumber: row.monthNumber,
                    category: row.category,
                    value: 0,
                };
                current.value += Number(row.value || 0);
                totals.set(key, current);
            });
        });

        return [...totals.values()].sort((a, b) => (
            a.year - b.year ||
            a.monthNumber - b.monthNumber ||
            a.category.localeCompare(b.category)
        ));
    }, [chartYears, monthRange, reportsByYear]);

    const sortedCategoriesForChart = React.useMemo(() => {
        const totals = new Map<string, number>();
        categoryMonthlyTotals.forEach((row) => {
            totals.set(row.category, (totals.get(row.category) ?? 0) + row.value);
        });
        return [...totals.entries()]
            .sort(([catA, totalA], [catB, totalB]) => totalB - totalA || catA.localeCompare(catB))
            .map(([category]) => category);
    }, [categoryMonthlyTotals]);

    const categoryGroupedBarData = React.useMemo(() => {
        const valueByYearCategoryMonth = new Map<string, number>();
        categoryMonthlyTotals.forEach((row) => {
            valueByYearCategoryMonth.set(
                `${row.year}\t${row.category}\t${row.monthNumber}`,
                row.value
            );
        });

        return {
            labels: monthLabels,
            datasets: chartYears.flatMap((year) => (
                sortedCategoriesForChart.flatMap((category, categoryIndex) => {
                    const color = categoryColorByName.get(category) ?? categoryFallbackColor(categoryIndex);
                    const data = monthLabels.map((_, monthIndex) => (
                        valueByYearCategoryMonth.get(`${year}\t${category}\t${startMonth + monthIndex}`) ?? 0
                    ));

                    if (!data.some((value) => value > 0)) return [];

                    return [{
                        type: 'bar' as const,
                        year,
                        category,
                        label: `${year} · ${category}`,
                        data,
                        stack: String(year),
                        backgroundColor: color,
                        borderColor: color,
                        borderWidth: 1,
                    }];
                })
            )),
        };
    }, [categoryColorByName, categoryMonthlyTotals, chartYears, monthLabels, sortedCategoriesForChart, startMonth]);

    const chartOptions = React.useMemo(
        () => ({
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index' as const, intersect: false },
            plugins: {
                title: {
                    display: true,
                    text: tr("Total expenses per month (monthly report wizard rules: per-year expenses BUDGET_ONLY, one-off IGNORE)"),
                },
                legend: { display: !isMobile, position: 'top' as const },
                tooltip: {
                    callbacks: {
                        label: (ctx: { dataset?: { label?: string }; parsed?: { y?: number } }) => {
                            const value = ctx.parsed?.y ?? 0;
                            return `${ctx.dataset?.label}: €${chartNumberFormat.format(value)}`;
                        },
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: hideDecimals ? 0 : undefined,
                        callback: (v: string | number) => `€${chartNumberFormat.format(Number(v))}`,
                    },
                },
            },
        }),
        [chartNumberFormat, hideDecimals, isMobile]
    );

    const categoryChartOptions = React.useMemo(
        () => ({
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index' as const, intersect: false },
            scales: {
                x: { stacked: true },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    ticks: {
                        precision: hideDecimals ? 0 : undefined,
                        callback: (v: string | number) => `€${chartNumberFormat.format(Number(v))}`,
                    },
                },
            },
            plugins: {
                title: {
                    display: true,
                    text: tr("Expenses by category per month (grouped by selected year)"),
                },
                legend: { display: !isMobile, position: 'top' as const },
                tooltip: {
                    callbacks: {
                        label: (ctx: { dataset?: { label?: string }; parsed?: { y?: number } }) => {
                            const value = ctx.parsed?.y ?? 0;
                            return `${ctx.dataset?.label}: €${chartNumberFormat.format(value)}`;
                        },
                    },
                },
            },
        }),
        [chartNumberFormat, hideDecimals, isMobile]
    );

    const canDownload = !loadingCharts && chartYears.length > 0;
    function downloadDisplayedData() {
        if (!canDownload || !expenseTables.current) return;

        const chart = showCategoryInfo ? {
            view: 'per-category',
            series: categoryGroupedBarData.datasets.map(({ year, category, data }) => ({ year, category, months: data })),
        } : {
            view: 'totals',
            series: lineData.datasets.map(({ label, data }) => ({ year: Number(label), months: data })),
        };
        const rangeSuffix = isFullYear ? '' : `-months-${startMonth}-${endMonth}`;
        downloadJson(`yearly-comparisons-${chartYears.join('-')}${rangeSuffix}.json`, {
            currency: 'EUR',
            years: chartYears,
            months: monthLabels,
            monthRange,
            ongoingAverageMonthsByYear: Object.fromEntries(
                chartYears.map((year) => [year, isFullYear ? averageMonthsByYear[year] ?? DEFAULT_AVERAGE_MONTHS : monthCount]),
            ),
            chart,
            ...expenseTables.current.getData(),
        });
    }

    if (!activeTeamId) {
        return (
            <Box sx={{
                p: 2
            }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    return (
        <FinancesPageShell
            title={tr("Yearly Comparisons")}
            subtitle={subtitle}
            hideSubtitleOnMobile
            actions={
                <YearlyComparisonsSettings
                    subtitle={subtitle}
                    selectedYears={sortedSelectedYears}
                    yearActionsDisabled={loadingList || budgetYears.length === 0}
                    onSelectAllYears={selectAllYears}
                    onClearYears={clearYears}
                    showCategoryInfo={showCategoryInfo}
                    onShowCategoryInfoChange={setShowCategoryInfo}
                    hideDecimals={hideDecimals}
                    onHideDecimalsChange={setHideDecimals}
                    hideMonthColumns={hideMonthColumns}
                    onHideMonthColumnsChange={setHideMonthColumns}
                    categoryTotalsOnly={categoryTotalsOnly}
                    onCategoryTotalsOnlyChange={setCategoryTotalsOnly}
                    averageMonthsByYear={averageMonthsByYear}
                    monthRange={monthRange}
                    onMonthRangeChange={setMonthRange}
                    isFullYear={isFullYear}
                    onAverageMonthsChange={(year, months) =>
                        setAverageMonthsByYear((current) => ({ ...current, [year]: months }))}
                    onAutoCalculate={() => averages.autoCalculate.mutate(sortedSelectedYears, {
                        onSuccess: (counts) => setAverageMonthsByYear((current) => ({ ...current, ...counts })),
                    })}
                    autoCalculating={averages.autoCalculate.isPending}
                    autoCalculateFailed={averages.autoCalculate.isError}
                    onDownload={downloadDisplayedData}
                    downloadDisabled={!canDownload}
                />
            }
            fullWidth
        >
            {loadingList ? (
                <Box sx={{ mb: 2 }}>
                    <LoadingSpinner />
                </Box>
            ) : budgetYears.length === 0 ? (
                <Alert severity="info" sx={{ mb: 2 }}>

                    {tr("No yearly budgets found for this team. Create one from Yearly Budgets in the menu.")}
                </Alert>
            ) : (
                <YearlyComparisonsYearToolbar
                    budgetYears={budgetYears}
                    selectedYears={selectedYears}
                    toggleYear={toggleYear}
                />
            )}
            {loadError && (
                <Alert severity="warning" sx={{ mb: 2 }} onClose={dismissLoadError}>
                    {loadError}
                </Alert>
            )}
            {Object.keys(yearErrors).length > 0 && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    <Typography gutterBottom sx={{
                        fontWeight: 600
                    }}>

                        {tr("Some years could not be loaded")}
                    </Typography>
                    <Stack component="ul" sx={{ m: 0, pl: 2 }}>
                        {Object.entries(yearErrors)
                            .sort(([item], [item2]) => Number(item) - Number(item2))
                            .map(([year2, msg]) => (
                                <Typography key={year2} component="li" variant="body2">
                                    {year2}: {msg}
                                </Typography>
                            ))}
                    </Stack>
                </Alert>
            )}
            {!loadingList && budgetYears.length > 0 && selectedYears.size === 0 && (
                <Alert severity="info">{tr("Select at least one year.")}</Alert>
            )}
            {loadingCharts && (
                <LoadingSpinner sx={{ mb: 2 }} />
            )}
            {canDownload && (
                <>
                    <Box sx={{ height: 440 }}>
                        {showCategoryInfo ? (
                            <Bar
                                data={categoryGroupedBarData}
                                options={asChartOptions<'bar'>(categoryChartOptions)}
                            />
                        ) : (
                            <Line data={lineData} options={asChartOptions<'line'>(chartOptions)} />
                        )}
                    </Box>
                    <YearlyExpenseTables
                        key={activeTeamId}
                        ref={expenseTables}
                        teamId={activeTeamId}
                        years={chartYears}
                        reports={reportsByYear}
                        averages={averages}
                        monthRange={monthRange}
                        hideDecimals={hideDecimals}
                        categoryTotalsOnly={categoryTotalsOnly}
                        hideMonthColumns={hideMonthColumns}
                    />
                </>
            )}
            {!loadingCharts && chartYears.length === 0 && sortedSelectedYears.length > 0 && (
                <Alert severity="info">{tr("No successful report data for the selected years. Fix errors above or adjust your selection.")}</Alert>
            )}
        </FinancesPageShell>
    );
}
