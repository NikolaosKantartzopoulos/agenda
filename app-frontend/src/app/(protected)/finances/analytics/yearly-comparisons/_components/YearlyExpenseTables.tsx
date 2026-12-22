'use client';

import {
    Fragment, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref,
} from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Alert, Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
    useTheme,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { listOngoingExpenses } from '@/app/(protected)/finances/_api/transactions-api';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import type { MonthlyReportDto } from '@/app/(protected)/finances/_types/monthly-report-types';
import { useMeContext } from '@/contexts/me-context';
import { chartMonthShortLabels } from '@/i18n/formatters';
import { useI18n } from '@/i18n/I18nProvider';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { groupBy } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { readableTextColor } from '@/lib/ui/contrast';
import {
    expenseCellTransactionsHref, expenseMonthRange, reportDate, reportDateFormatter,
    type ExpenseCellSelection, type ExpenseTransactionFilters,
} from '@/app/(protected)/finances/_utils/expense-transaction-preview';
import ExpenseTransactionPreview, {
    ExpensePreviewTrigger, useExpenseTransactionPreview, type ExpensePreview,
} from '@/app/(protected)/finances/_components/ExpenseTransactionPreview';
import type { useYearlyExpenseAverages } from '../useYearlyExpenseAverages';
import {
    DEFAULT_AVERAGE_MONTHS, expenseAverageParts, expenseHeatPosition, expenseYearRows, includesComparisonMonth,
    yearlyExpenseBreakdown, type AverageMonthsByYear, type ComparisonMonthRange,
} from '../_utils/yearly-expenses';

type ExpenseRowsData = ReturnType<typeof expenseYearRows>;
const SUMMARY_COLUMN_COUNT = 5;

function useComparisonColumnWidths() {
    const rootRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        let observed = new Set<HTMLElement>();
        function measure() {
            const widths = new Map<HTMLTableElement, { month: number; summary: number }>();
            const labelWidths = new Map<HTMLTableElement, number>();
            for (const value of observed) {
                const table = value.closest('table');
                if (!table) continue;
                const width = Math.ceil(value.getBoundingClientRect().width);
                if (value.dataset.stickyColumn === 'label') {
                    labelWidths.set(table, Math.max(labelWidths.get(table) ?? 0, width));
                    continue;
                }
                const group = value.dataset.comparisonValue === 'month' ? 'month' : 'summary';
                const tableWidths = widths.get(table) ?? { month: 0, summary: 0 };
                tableWidths[group] = Math.max(tableWidths[group], width);
                widths.set(table, tableWidths);
            }
            for (const [table, width] of labelWidths) {
                const next = `${width}px`;
                if (table.style.getPropertyValue('--sticky-label-width') !== next) {
                    table.style.setProperty('--sticky-label-width', next);
                }
            }
            for (const [table, tableWidths] of widths) {
                for (const [group, width] of Object.entries(tableWidths)) {
                    const property = `--${group}-value-width`;
                    const next = `${width}px`;
                    if (table.style.getPropertyValue(property) !== next) table.style.setProperty(property, next);
                }
            }
        }

        const resize = new ResizeObserver(measure);
        const syncValues = () => {
            const values = new Set(root.querySelectorAll<HTMLElement>('[data-comparison-value], [data-sticky-column="label"]'));
            for (const value of observed) {
                if (!values.has(value)) resize.unobserve(value);
            }
            for (const value of values) {
                if (!observed.has(value)) resize.observe(value);
            }
            observed = values;
            measure();
        };

        const mutations = new MutationObserver(syncValues);
        mutations.observe(root, { childList: true, subtree: true, characterData: true });
        syncValues();
        return () => {
            mutations.disconnect();
            resize.disconnect();
        };
    }, []);

    return rootRef;
}

function averagePartsForRow(
    { year, total, ongoingTotal, months }: ExpenseRowsData[number],
    averageMonthsByYear: AverageMonthsByYear,
    unavailableAverageYears?: ReadonlySet<number>,
) {
    if (months.length < DEFAULT_AVERAGE_MONTHS) return [{ amount: total, months: months.length }];
    if (unavailableAverageYears?.has(year)) return undefined;
    return expenseAverageParts(total, ongoingTotal, averageMonthsByYear[year] ?? DEFAULT_AVERAGE_MONTHS);
}

function averageAmount(parts: ReturnType<typeof averagePartsForRow>) {
    return parts?.reduce((sum, { amount, months }) => sum + amount / months, 0);
}

function averageYearChanges(rows: ExpenseRowsData, averages: (number | undefined)[], index: number) {
    const row = rows[index];
    const current = averages[index];
    const previous = averages[index + 1];
    if (rows[index + 1]?.year !== row.year - 1 || current === undefined || previous === undefined) {
        return { monthlyDifference: null, periodDifference: null, relativeChange: null };
    }

    const monthlyDifference = current - previous;
    return {
        monthlyDifference,
        periodDifference: monthlyDifference * row.months.length,
        relativeChange: previous === 0 ? null : monthlyDifference / Math.abs(previous),
    };
}

function comparisonChangeSx(change: number | null) {
    if (change === null) return undefined;
    const intensity = Math.min(Math.abs(change) / 0.25, 1) * 100;
    const color = change < 0 ? '#81c995' : '#f28b82';
    return { bgcolor: `color-mix(in srgb, ${color} ${intensity}%, white)`, color: '#171717' };
}

type ExportedRow = {
    year: number;
    months: number[];
    total: number;
    yearOverYearChangePercent: number | null;
    yearOverYearDifference: number | null;
    monthlyAverage: number | null;
    monthlyAverageDifference: number | null;
};
type ExportedGroup = { name: string; rows: ExportedRow[] };
type ExportedSection = ExportedGroup & { subcategories: (ExportedGroup & { budgetEntries?: ExportedGroup[] })[] };

export type YearlyExpenseTableExport = {
    getData: () => { expenseBreakdown: ExportedSection[]; grandTotal: ExportedRow[] };
};

function ExpenseRows({
    label, rows, money, percent, differenceMoney, filters, preview, averageMonthsByYear, unavailableAverageYears,
    monthRange, resolveSubcategory, hideMonthColumns,
    subtotal = false, firstGroup = false, nested = false,
}: {
    label: ReactNode;
    rows: ExpenseRowsData;
    money: Intl.NumberFormat;
    percent: Intl.NumberFormat;
    differenceMoney: Intl.NumberFormat;
    filters?: ExpenseTransactionFilters;
    preview?: ExpensePreview;
    averageMonthsByYear: AverageMonthsByYear;
    unavailableAverageYears?: ReadonlySet<number>;
    monthRange: ComparisonMonthRange;
    resolveSubcategory?: ExpenseCellSelection['resolveSubcategory'];
    hideMonthColumns: boolean;
    subtotal?: boolean;
    firstGroup?: boolean;
    nested?: boolean;
}) {
    const cellIdPrefix = useId();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const values = rows.flatMap((row) => row.months);
    const minMonth = Math.min(...values);
    const maxMonth = Math.max(...values);
    const totals = rows.map((row) => row.total);
    const minTotal = Math.min(...totals);
    const maxTotal = Math.max(...totals);

    const partsByRow = rows.map((row) => averagePartsForRow(row, averageMonthsByYear, unavailableAverageYears));
    const averages = partsByRow.map(averageAmount);
    const availableAverages = averages.filter((amount) => amount !== undefined);
    const minAverage = Math.min(...availableAverages);
    const maxAverage = Math.max(...availableAverages);

    return rows.map(({ year, months, total }, index) => {
        const periodRange = {
            dateFrom: expenseMonthRange(year, monthRange.startMonth).dateFrom,
            dateTo: expenseMonthRange(year, monthRange.endMonth).dateTo,
        };
        function amountCell(kind: 'month' | 'total' | 'average', reportedAmount: number, position?: number, month?: number) {
            const id = `${cellIdPrefix}-${year}-${month ?? kind}`;
            const range = month ? expenseMonthRange(year, month) : periodRange;
            const averageParts = kind === 'average' ? partsByRow[index] : undefined;
            const selection: ExpenseCellSelection = { range, reportedAmount, filters, averageParts, resolveSubcategory };
            const value = kind === 'average' ? averages[index] : reportedAmount;
            const amount = !value ? '—' : money.format(value);
            const content = <span data-comparison-value={kind === 'month' ? 'month' : 'summary'}>{amount}</span>;
            return (
                <TableCell key={month ?? kind} align="right" data-amount
                    data-summary-column={kind === 'month' ? undefined : kind === 'total' ? 'start' : 'middle'}
                    sx={{
                        bgcolor: position === undefined ? undefined
                            : `hsl(${142 - 138 * position} ${isDark ? 45 : 65}% ${isDark ? 25 : 82}%)`,
                        color: position === undefined ? undefined : isDark ? '#fff' : '#171717',
                        fontWeight: kind === 'total' ? 700 : undefined,
                    }}>
                    {value === undefined || !preview ? content : (
                        <ExpensePreviewTrigger id={id} preview={preview} selection={selection} href={expenseCellTransactionsHref(selection)}>
                            {content}
                        </ExpensePreviewTrigger>
                    )}
                </TableCell>
            );
        }

        const totalPosition = expenseHeatPosition(total, minTotal, maxTotal);
        const average = averages[index];
        const averagePosition = average === undefined ? undefined : expenseHeatPosition(average, minAverage, maxAverage);
        const { monthlyDifference, periodDifference, relativeChange } = averageYearChanges(rows, averages, index);
        const changeSx = comparisonChangeSx(relativeChange);
        return (
            <TableRow key={year} sx={{
                bgcolor: subtotal ? 'action.hover' : undefined,
                '& > *': {
                    borderTop: index === 0 && !firstGroup ? '6px solid' : undefined,
                    borderTopColor: 'background.paper',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: subtotal ? 700 : undefined,
                },
            }}>
                {index === 0 && (
                    <TableCell component="th" scope="rowgroup" rowSpan={rows.length}
                        data-sticky-column="label"
                        sx={{ verticalAlign: 'top', pl: nested ? 2 : 1 }}>
                        {label}
                    </TableCell>
                )}
                <TableCell component="th" scope="row" data-sticky-column="year" sx={{ fontWeight: 600 }}>{year}</TableCell>
                {!hideMonthColumns && months.map((value, monthIndex) =>
                    amountCell('month', value, expenseHeatPosition(value, minMonth, maxMonth), monthRange.startMonth + monthIndex))}
                {amountCell('total', total, totalPosition)}
                <TableCell align="right" data-summary-column="middle" sx={changeSx}>
                    <span data-comparison-value="summary">{periodDifference === null ? '—' : differenceMoney.format(periodDifference)}</span>
                </TableCell>
                {amountCell('average', total, averagePosition)}
                <TableCell align="right" data-summary-column="middle" sx={changeSx}>
                    <span data-comparison-value="summary">{monthlyDifference === null ? '—' : differenceMoney.format(monthlyDifference)}</span>
                </TableCell>
                <TableCell align="right" data-summary-column="end" sx={changeSx}>
                    <span data-comparison-value="summary">{relativeChange === null ? '—' : percent.format(relativeChange)}</span>
                </TableCell>
            </TableRow>
        );
    });
}

function budgetEntriesQuery(teamId: string, filters: ExpenseTransactionFilters & { subcategoryId: string }, years: number[]) {
    const dateFrom = `${Math.min(...years) - 1}-12-30`;
    const dateTo = `${Math.max(...years) + 1}-01-02`;
    return queryOptions({
        queryKey: ['tx', teamId, 'ongoing', filters.subcategoryId, dateFrom, dateTo],
        queryFn: ({ signal }) => listOngoingExpenses(filters, dateFrom, dateTo, signal),
        staleTime: 2 * 60_000,
        placeholderData: undefined,
    });
}

function budgetEntryRows(
    data: Awaited<ReturnType<typeof listOngoingExpenses>>,
    years: number[],
    monthRange: ComparisonMonthRange,
    dateFormatter: Intl.DateTimeFormat,
    entryById: ReturnType<typeof useFinances>['entryById'],
    locale: ReturnType<typeof useI18n>['locale'],
) {
    const transactions = data.flatMap((tx) => {
        const date = reportDate(tx.transactionDate, dateFormatter);
        const year = Number(date.slice(0, 4));
        const monthNumber = Number(date.slice(5, 7));
        if (!years.includes(year) || !includesComparisonMonth(monthRange, monthNumber)) return [];
        return [{
            entryId: tx.budgetEntryId ?? '',
            year,
            monthNumber,
            value: Math.abs(Number(tx.amount)),
        }];
    });
    return [...groupBy(transactions, (tx) => tx.entryId)].map(([id, txs]) => ({
        id,
        name: id ? entryById[id]?.entryDisplayName ?? tr("Budget entry", [], locale) : tr("No budget entry", [], locale),
        rows: expenseYearRows(years, txs, monthRange),
    })).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

function BudgetEntryGroups({
    teamId, filters, years, monthRange, money, percent, differenceMoney, entryById, preview, dateFormatter, averageMonthsByYear,
    hideMonthColumns,
}: {
    teamId: string;
    filters: ExpenseTransactionFilters & { subcategoryId: string };
    years: number[];
    monthRange: ComparisonMonthRange;
    money: Intl.NumberFormat;
    percent: Intl.NumberFormat;
    differenceMoney: Intl.NumberFormat;
    entryById: ReturnType<typeof useFinances>['entryById'];
    preview: ExpensePreview;
    averageMonthsByYear: AverageMonthsByYear;
    dateFormatter: Intl.DateTimeFormat;
    hideMonthColumns: boolean;
}) {
    const { locale } = useI18n();
    const { data, isPending, isError } = useQuery(budgetEntriesQuery(teamId, filters, years));
    const entries = useMemo(() => budgetEntryRows(data ?? [], years, monthRange, dateFormatter, entryById, locale),
        [data, dateFormatter, entryById, locale, monthRange, years]);

    return (
        <>
            <TableBody>
                <TableRow>
                    <TableCell colSpan={hideMonthColumns ? 2 : monthRange.endMonth - monthRange.startMonth + 3}
                        sx={{ fontWeight: 600, pl: 2, bgcolor: 'action.hover' }}>
                        {isPending ? tr("Loading…", [], locale)
                            : isError ? tr("Could not load expenses by budget entry.", [], locale)
                            : entries.length ? tr("Ongoing expenses by budget entry", [], locale)
                            : tr("No ongoing expenses in the selected period.", [], locale)}
                    </TableCell>
                    <TableCell colSpan={SUMMARY_COLUMN_COUNT} data-summary-column="span" sx={{ bgcolor: 'action.hover' }} />
                </TableRow>
            </TableBody>
            {entries.map(({ id, name, rows }) => (
                <TableBody key={id}>
                    <ExpenseRows label={name} rows={rows} money={money} percent={percent} differenceMoney={differenceMoney}
                        preview={preview} nested firstGroup
                        hideMonthColumns={hideMonthColumns}
                        monthRange={monthRange} averageMonthsByYear={averageMonthsByYear}
                        filters={{ ...filters, budgetEntryId: id }} />
                </TableBody>
            ))}
        </>
    );
}

export default function YearlyExpenseTables({
    teamId, years, reports, averages, monthRange, hideDecimals, categoryTotalsOnly, hideMonthColumns, ref,
}: {
    teamId: string;
    years: number[];
    reports: Record<number, MonthlyReportDto | undefined>;
    averages: ReturnType<typeof useYearlyExpenseAverages>;
    monthRange: ComparisonMonthRange;
    hideDecimals: boolean;
    categoryTotalsOnly: boolean;
    hideMonthColumns: boolean;
    ref?: Ref<YearlyExpenseTableExport>;
}) {
    const { locale } = useI18n();
    const groupColumnHeading = tr(categoryTotalsOnly ? "Category totals" : "Subcategory", [], locale);
    const theme = useTheme();
    const tableSectionRef = useComparisonColumnWidths();
    const summaryBorder = theme.palette.mode === 'dark' ? '2px solid #c9a65a' : '2px solid #a87b28';
    const { categories, subcategories, subcategoryById, entryById } = useFinances();
    const { userContextData } = useMeContext();
    const queryClient = useQueryClient();
    const timeZone = userContextData?.currentUser.timezone;
    const dateFormatter = useMemo(() => reportDateFormatter(timeZone), [timeZone]);
    const preview = useExpenseTransactionPreview();
    const { close: closePreview } = preview;
    useEffect(() => closePreview(), [closePreview, monthRange, categoryTotalsOnly, hideMonthColumns]);
    const [expandedSubcategories, setExpandedSubcategories] = useState(() => new Set<string>());
    const { ongoingReports, unavailableAverageYears, averageMonthsByYear, loading, hasError, retry } = averages;
    const breakdown = yearlyExpenseBreakdown(years, reports, ongoingReports, monthRange);
    const sections = breakdown.categories.map((section) => {
        const category = categories.find((item) =>
            item.categoryDisplayName === section.name && item.categoryTransactionType !== 'INCOME');
        const categoryFilters = category ? { categoryId: category.categoryId } : undefined;
        return {
            ...section,
            isGrandTotal: false,
            categoryColor: category?.effectiveHexColor,
            categoryFilters,
            subcategories: categoryTotalsOnly ? [] : section.subcategories.map((subcategory) => {
                const context = subcategories.find((item) =>
                    item.categoryId === category?.categoryId && item.subcategoryDisplayName === subcategory.name);
                const filters = categoryFilters && context
                    ? { ...categoryFilters, subcategoryId: context.subcategoryId }
                    : undefined;
                return {
                    ...subcategory,
                    color: context?.subcategoryEffectiveHexColor,
                    filters,
                    expanded: !!filters && expandedSubcategories.has(filters.subcategoryId),
                };
            }),
        };
    });
    const tables = [...sections, {
        name: tr("All categories combined", [], locale),
        isGrandTotal: true,
        rows: breakdown.grandTotalRows,
        categoryColor: undefined,
        categoryFilters: undefined,
        subcategories: [],
    }];
    const months = hideMonthColumns ? [] : chartMonthShortLabels(locale)
        .slice(monthRange.startMonth - 1, monthRange.endMonth)
        .map((month) => month.toLocaleUpperCase(locale));
    const money = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: hideDecimals ? 0 : 2 });
    const percent = new Intl.NumberFormat(intlLocale(locale), {
        style: 'percent', maximumFractionDigits: hideDecimals ? 0 : 1, signDisplay: 'exceptZero',
    });
    const differenceMoney = new Intl.NumberFormat(intlLocale(locale), {
        maximumFractionDigits: hideDecimals ? 0 : 2, signDisplay: 'exceptZero',
    });

    useImperativeHandle(ref, () => ({
        getData: () => {
            const exportRows = (rows: ExpenseRowsData, unavailableYears?: ReadonlySet<number>): ExportedRow[] => {
                const rowAverages = rows.map((row) => averageAmount(averagePartsForRow(row, averageMonthsByYear, unavailableYears)));
                return rows.map((row, index) => {
                    const { monthlyDifference, periodDifference, relativeChange } = averageYearChanges(rows, rowAverages, index);
                    return {
                        year: row.year,
                        months: row.months,
                        total: row.total,
                        yearOverYearChangePercent: relativeChange === null ? null : relativeChange * 100,
                        yearOverYearDifference: periodDifference,
                        monthlyAverage: rowAverages[index] ?? null,
                        monthlyAverageDifference: monthlyDifference,
                    };
                });
            };

            const expenseBreakdown = sections.map((section) => ({
                name: section.name,
                rows: exportRows(section.rows, unavailableAverageYears),
                subcategories: section.subcategories.map(({ name, rows, expanded, filters }) => {
                    const group = { name, rows: exportRows(rows, unavailableAverageYears) };
                    if (!expanded || !filters) return group;
                    const { queryKey } = budgetEntriesQuery(teamId, filters, years);
                    const data = queryClient.getQueryData(queryKey);
                    return data ? {
                        ...group,
                        budgetEntries: budgetEntryRows(data, years, monthRange, dateFormatter, entryById, locale)
                            .map((entry) => ({ name: entry.name, rows: exportRows(entry.rows) })),
                    } : group;
                }),
            }));
            return { expenseBreakdown, grandTotal: exportRows(breakdown.grandTotalRows, unavailableAverageYears) };
        },
    }));

    return (
        <Box ref={tableSectionRef} component="section" sx={{
            mt: 3, minWidth: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 2.5,
        }}>
            {/*<Typography component="h2" variant="h6">{tr("Expense breakdown", [], locale)}</Typography>*/}
            {loading && (
                <Typography role="status" variant="body2" color="text.secondary" sx={{ flexBasis: '100%' }}>
                    {tr("Calculating monthly averages…", [], locale)}
                </Typography>
            )}
            {hasError && (
                <Alert severity="warning" sx={{ flexBasis: '100%' }} action={
                    <Button color="inherit" size="small" onClick={retry}>
                        {tr("Retry", [], locale)}
                    </Button>
                }>
                    {tr("Could not calculate some monthly averages.", [], locale)}
                </Alert>
            )}
            {!sections.length && (
                <Typography color="text.secondary" sx={{ flexBasis: '100%' }}>
                    {tr("No expenses in the selected period.", [], locale)}
                </Typography>
            )}
            {tables.map((section) => {
                const { categoryColor, categoryFilters, isGrandTotal } = section;
                return (
                    <Box key={isGrandTotal ? 'grand-total' : `category:${section.name}`} component="section" sx={{
                        width: isGrandTotal ? '100%' : 'max-content',
                        maxWidth: '100%',
                        minWidth: 0,
                    }}>
                        <Typography component="h3" variant="subtitle1" sx={{
                            mb: 0.5,
                            fontWeight: 700,
                            color: categoryColor ? readableTextColor(categoryColor, theme.palette.background.default) : 'text.primary',
                        }}>
                            {section.name}
                        </Typography>
                        <TableContainer sx={{
                            width: 'fit-content',
                            maxWidth: '100%',
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                            bgcolor: 'background.paper',
                        }}>
                            <Table size="small" aria-label={section.name} sx={{
                                width: 'max-content',
                                '& th, & td': { px: 0.75, py: 0.5, whiteSpace: 'nowrap' },
                                '& td[data-amount]': { p: 0 },
                                '& [data-month-columns]': {
                                    width: `calc(var(--month-value-width) + ${theme.spacing(1.5)})`,
                                },
                                '& [data-summary-columns]': {
                                    width: `calc(var(--summary-value-width) + ${theme.spacing(1.5)} + 2px)`,
                                },
                                '& [data-comparison-value]': { display: 'inline-block', flexShrink: 0 },
                                '& thead th': { fontWeight: 700, bgcolor: 'action.hover' },
                                '& [data-sticky-column="label"]': {
                                    position: 'sticky',
                                    left: 0,
                                    zIndex: 2,
                                    bgcolor: 'background.paper',
                                    boxShadow: `2px 0 ${theme.palette.background.paper}`,
                                },
                                '& [data-sticky-column="year"]': {
                                    position: 'sticky',
                                    left: 'var(--sticky-label-width, 0px)',
                                    zIndex: 2,
                                    bgcolor: 'background.paper',
                                    boxShadow: `2px 0 ${theme.palette.background.paper}`,
                                },
                                '& thead [data-sticky-column]': { zIndex: 4, bgcolor: 'action.hover' },
                                '& [data-summary-column="start"], & [data-summary-column="span"]': {
                                    borderInlineStart: summaryBorder,
                                },
                                '& [data-summary-column="end"], & [data-summary-column="span"]': {
                                    borderInlineEnd: summaryBorder,
                                },
                                '& thead [data-summary-column]': { borderTop: summaryBorder },
                                '& tbody:last-child > tr:last-child > [data-summary-column]': { borderBottom: summaryBorder },
                            }}>
                                <colgroup>
                                    <col span={2} />
                                    {months.length > 0 && <col span={months.length} data-month-columns />}
                                    <col span={SUMMARY_COLUMN_COUNT} data-summary-columns />
                                </colgroup>
                                <TableHead>
                                    <TableRow>
                                        <TableCell scope="col" data-sticky-column="label">
                                            {isGrandTotal ? tr("Category totals", [], locale) : groupColumnHeading}
                                        </TableCell>
                                        <TableCell scope="col" data-sticky-column="year">{tr("Year", [], locale)}</TableCell>
                                        {months.map((month, index) => (
                                            <TableCell key={index} scope="col" align="right">
                                                <span data-comparison-value="month">{month}</span>
                                            </TableCell>
                                        ))}
                                        <TableCell scope="col" align="right" data-summary-column="start">
                                            <span data-comparison-value="summary">{tr("Total", [], locale)}</span>
                                        </TableCell>
                                        <TableCell scope="col" align="right" data-summary-column="middle"
                                            title={tr("Monthly average change scaled to the selected period", [], locale)}>
                                            <span data-comparison-value="summary">Δ€</span>
                                        </TableCell>
                                        <TableCell scope="col" align="right" data-summary-column="middle">
                                            <span data-comparison-value="summary">{tr("Avg/m", [], locale)}</span>
                                        </TableCell>
                                        <TableCell scope="col" align="right" data-summary-column="middle"
                                            title={tr("Monthly average change from previous year", [], locale)}>
                                            <span data-comparison-value="summary">{tr("Μ.Ο. Δ€", [], locale)}</span>
                                        </TableCell>
                                        <TableCell scope="col" align="right" data-summary-column="end"
                                            title={tr("Percentage change in the monthly average from the previous year", [], locale)}>
                                            <span data-comparison-value="summary">Δ%</span>
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                {section.subcategories.map((subcategory, index) => {
                                    const { color, expanded, filters } = subcategory;
                                    const label = filters ? (
                                        <Button size="small" color="inherit" aria-expanded={expanded}
                                            aria-label={subcategory.name + ' · ' + tr("Ongoing expenses by budget entry", [], locale)}
                                            onClick={() => setExpandedSubcategories((current) => {
                                                const next = new Set(current);
                                                if (!next.delete(filters.subcategoryId)) next.add(filters.subcategoryId);
                                                return next;
                                            })}
                                            endIcon={<ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : undefined }} />}
                                            sx={{
                                                p: 0, textTransform: 'none', fontSize: 'inherit', fontWeight: 700,
                                                color: color ? readableTextColor(color, theme.palette.background.paper) : 'text.primary',
                                            }}>
                                            {subcategory.name}
                                        </Button>
                                    ) : subcategory.name;
                                    return (
                                        <Fragment key={subcategory.name}>
                                            <TableBody>
                                                <ExpenseRows label={label} rows={subcategory.rows} money={money} percent={percent}
                                                    hideMonthColumns={hideMonthColumns}
                                                    differenceMoney={differenceMoney}
                                                    monthRange={monthRange}
                                                    filters={filters} preview={preview} averageMonthsByYear={averageMonthsByYear}
                                                    unavailableAverageYears={unavailableAverageYears} firstGroup={index === 0} />
                                            </TableBody>
                                            {expanded && filters && (
                                                <BudgetEntryGroups teamId={teamId} filters={filters} years={years} monthRange={monthRange}
                                                    hideMonthColumns={hideMonthColumns}
                                                    money={money} percent={percent} differenceMoney={differenceMoney}
                                                    entryById={entryById} preview={preview} dateFormatter={dateFormatter}
                                                    averageMonthsByYear={averageMonthsByYear} />
                                            )}
                                        </Fragment>
                                    );
                                })}
                                <TableBody>
                                    <ExpenseRows label={tr("Total", [], locale)} rows={section.rows} money={money} percent={percent}
                                        hideMonthColumns={hideMonthColumns}
                                        differenceMoney={differenceMoney}
                                        monthRange={monthRange}
                                        filters={categoryFilters} preview={isGrandTotal ? undefined : preview}
                                        averageMonthsByYear={averageMonthsByYear}
                                        resolveSubcategory={(id) => {
                                            const subcategory = subcategoryById[id];
                                            return subcategory && {
                                                name: subcategory.subcategoryDisplayName,
                                                color: subcategory.subcategoryEffectiveHexColor,
                                            };
                                        }}
                                        unavailableAverageYears={unavailableAverageYears}
                                        firstGroup={categoryTotalsOnly || isGrandTotal} subtotal />
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );
            })}
            <ExpenseTransactionPreview preview={preview} teamId={teamId} money={money} dateFormatter={dateFormatter} />
        </Box>
    );
}
