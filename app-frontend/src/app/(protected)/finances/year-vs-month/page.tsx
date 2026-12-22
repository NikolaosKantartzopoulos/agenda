'use client';

import { useEffect, type PointerEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Alert, Box, Button, LinearProgress, Paper, Stack, Table, TableBody, TableCell,
    TableContainer, TableFooter, TableHead, TableRow, Typography,
} from '@mui/material';
import { red } from '@mui/material/colors';
import { alpha, type Theme } from '@mui/material/styles';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { useI18n } from '@/i18n/I18nProvider';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { readableTextColor } from '@/lib/ui/contrast';
import ExpenseTransactionPreview, {
    ExpensePreviewTrigger, useExpenseTransactionPreview,
} from '../_components/ExpenseTransactionPreview';
import { expenseMonthRange, reportDateFormatter, type ExpenseCellSelection } from '../_utils/expense-transaction-preview';
import FinancesPageShell from '../_components/FinancesPageShell';
import { comparePeriods, subcategoryKey, type Amounts, type YearVsMonthReport } from './comparison';
import { loadYearVsMonth } from './loadYearVsMonth';

const PANEL_MAX_WIDTH = '32rem';

function differenceBar({ average, recent }: Amounts, lowerIsBetter: boolean, theme: Theme) {
    if (average <= 0) return {};

    const difference = (recent - average) / average;
    const improvement = lowerIsBetter ? -difference : difference;
    const endpoint = 50 + Math.max(-50, Math.min(50, improvement * 100));
    const start = Math.min(50, endpoint);
    const end = Math.max(50, endpoint);
    const negativeFill = theme.palette.mode === 'dark' ? red[200] : theme.palette.error.main;
    const fill = improvement < 0 ? negativeFill : theme.palette.success.main;
    const track = alpha(theme.palette.text.primary, 0.12);
    const center = theme.palette.text.primary;

    return {
        backgroundImage: [
            `linear-gradient(${center}, ${center})`,
            `linear-gradient(to right, ${track} ${start}%, ${fill} ${start}% ${end}%, ${track} ${end}%)`,
        ].join(', '),
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '3px 9px, 100% 4px',
    };
}

function recentAmountColor({ average, recent }: Amounts, lowerIsBetter: boolean) {
    const margin = Math.abs(average) * 0.05;
    if (recent >= average - margin && recent <= average + margin) return undefined;
    return (recent < average) === lowerIsBetter ? 'success.main' : 'error.main';
}

export default function YearVsMonthPage() {
    const { activeTeamId, userContextData } = useMeContext();
    const timeZone = userContextData?.currentUser.timezone;
    const report = useQuery({
        queryKey: ['finances', 'year-vs-month', activeTeamId, timeZone],
        queryFn: ({ signal }) => loadYearVsMonth(activeTeamId!, timeZone, signal),
        enabled: !!activeTeamId,
        placeholderData: undefined,
        staleTime: 0,
        refetchOnMount: 'always',
    });

    return (
        <FinancesPageShell fullWidth>
            {!activeTeamId ? (
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            ) : report.isError ? (
                <Alert severity="error" action={
                    <Button color="inherit" size="small" onClick={() => void report.refetch()}>
                        {tr("Retry")}
                    </Button>
                }>
                    {report.error.message || tr("Request failed")}
                </Alert>
            ) : !report.data ? (
                <LoadingSpinner />
            ) : (
                <Comparison key={activeTeamId} report={report.data} teamId={activeTeamId} timeZone={timeZone} />
            )}
        </FinancesPageShell>
    );
}

function Comparison({ report, teamId, timeZone }: {
    report: YearVsMonthReport;
    teamId: string;
    timeZone?: string;
}) {
    const { locale } = useI18n();
    const preview = useExpenseTransactionPreview();
    const { close: closePreview } = preview;
    useEffect(() => closePreview(), [closePreview, report, timeZone]);
    const previewDateFormatter = reportDateFormatter(timeZone);
    const language = intlLocale(locale);
    const money = new Intl.NumberFormat(language, { style: 'currency', currency: 'EUR' });
    const signedMoney = new Intl.NumberFormat(language, {
        style: 'currency', currency: 'EUR', signDisplay: 'exceptZero',
    });
    const percent = new Intl.NumberFormat(language, {
        style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero',
    });
    const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC' });
    const month = new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric', timeZone: 'UTC' });
    const { expenses, income, net } = comparePeriods(report);
    const expensesByCategory = new Map<string, typeof expenses.rows>();
    for (const row of expenses.rows) {
        const categoryRows = expensesByCategory.get(row.category);
        if (categoryRows) {
            categoryRows.push(row);
        } else {
            expensesByCategory.set(row.category, [row]);
        }
    }

    const averageLabel = tr("12-month average");
    const recentLabel = tr("Last 30 days");
    const differenceLabel = tr("Difference");
    const baselineRange = [
        month.format(new Date(`${report.baseline.startMonth}-01`)),
        month.format(new Date(`${report.baseline.endMonth}-01`)),
    ].join(' – ');
    const recentRange = date.formatRange(new Date(report.recentStart), new Date(report.recentEnd));
    const recentDates = { dateFrom: report.recentStart, dateTo: report.recentEnd };
    const [endYear, endMonth] = report.baseline.endMonth.split('-').map(Number);
    const baselineDates = {
        dateFrom: `${report.baseline.startMonth}-01`,
        dateTo: expenseMonthRange(endYear, endMonth).dateTo,
    };
    const subcategoryContext = {
        INCOME: new Map<string, YearVsMonthReport['subcategories'][number]>(),
        EXPENSE: new Map<string, YearVsMonthReport['subcategories'][number]>(),
    };
    const expenseCategoryColors = new Map<string, string>();
    for (const subcategory of report.subcategories) {
        const key = subcategoryKey(subcategory.categoryDisplayName, subcategory.subcategoryDisplayName);
        const transactionType = subcategory.categoryTransactionType ?? 'EXPENSE';
        subcategoryContext[transactionType].set(key, subcategory);
        if (transactionType === 'EXPENSE' && subcategory.categoryEffectiveHexColor) {
            expenseCategoryColors.set(subcategory.categoryDisplayName, subcategory.categoryEffectiveHexColor);
        }
    }
    const summaries = [
        { label: tr("Expenses"), amounts: expenses, lowerIsBetter: true, accent: 'error', showBars: true },
        { label: tr("Income"), amounts: income, lowerIsBetter: false, accent: 'success', showBars: true },
        { label: tr("Net"), amounts: net, lowerIsBetter: false, accent: 'info', showBars: false },
    ] as const;
    const maxTotal = Math.max(1, ...summaries.flatMap(({ amounts }) => [
        Math.abs(amounts.average), Math.abs(amounts.recent),
    ]));
    const summaryColumn = `minmax(0, ${PANEL_MAX_WIDTH})`;
    const numberStyle = { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;

    function deltaColor({ average, recent }: Amounts, lowerIsBetter: boolean) {
        const deltaInCents = Math.round(Math.abs(recent - average) * 100);
        if (!deltaInCents) return 'text.secondary';
        return (recent < average) === lowerIsBetter ? 'success.main' : 'error.main';
    }

    function renderDifference(amounts: Amounts, lowerIsBetter: boolean) {
        const delta = amounts.recent - amounts.average;
        const color = deltaColor(amounts, lowerIsBetter);
        const hasPercentage = amounts.average > 0;
        return (
            <>
                <Box component="span" sx={{ color, fontWeight: 600 }}>
                    {signedMoney.format(delta)}
                </Box>
                <Typography variant="caption" color={hasPercentage ? color : 'text.secondary'} sx={{ display: 'block' }}>
                    {hasPercentage ? percent.format(delta / amounts.average) : '—'}
                </Typography>
            </>
        );
    }

    return (
        <Stack spacing={2.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.75, sm: 3 }}
                sx={{ justifyContent: 'center', textAlign: 'center' }}>
                <Box>
                    <Typography component="span" variant="subtitle2" color="secondary.main">{averageLabel}</Typography>
                    <Typography component="span" variant="body2" color="text.secondary"> · {baselineRange}</Typography>
                </Box>
                <Box>
                    <Typography component="span" variant="subtitle2" color="primary.main">{recentLabel}</Typography>
                    <Typography component="span" variant="body2" color="text.secondary"> · {recentRange}</Typography>
                </Box>
            </Stack>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: summaryColumn, sm: `repeat(3, ${summaryColumn})` },
                justifyContent: 'center',
                columnGap: 1.5,
                rowGap: { xs: 1.5, sm: 0 },
            }}>
                {summaries.map(({ label, amounts, lowerIsBetter, accent, showBars }) => (
                    <Paper key={label} variant="outlined" sx={(theme) => ({
                        display: { sm: 'grid' },
                        gridRow: { sm: 'span 4' },
                        gridTemplateRows: { sm: 'subgrid' },
                        p: 1.5,
                        borderTop: 3,
                        borderTopColor: theme.palette[accent].main,
                        backgroundImage: `linear-gradient(${alpha(theme.palette[accent].main, 0.075)}, transparent)`,
                    })}>
                        <Typography component="h2" variant="subtitle1" color={`${accent}.main`} sx={{ fontWeight: 700 }}>
                            {label}
                        </Typography>
                        {[
                            { label: averageLabel, value: amounts.average, barColor: 'secondary' as const, amountColor: undefined },
                            {
                                label: recentLabel, value: amounts.recent, barColor: 'primary' as const,
                                amountColor: recentAmountColor(amounts, lowerIsBetter),
                            },
                        ].map(({ label: period, value, barColor, amountColor }) => (
                            <Box key={period} sx={{ mt: 1 }}>
                                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                                    <Typography variant="body2" color="text.secondary">{period}</Typography>
                                    <Typography variant="body2" sx={{ ...numberStyle, fontWeight: 600, color: amountColor }}>
                                        {money.format(value)}
                                    </Typography>
                                </Stack>
                                <LinearProgress aria-hidden="true" color={barColor} variant="determinate"
                                    value={Math.abs(value) / maxTotal * 100}
                                    sx={(theme) => ({
                                        height: 5,
                                        borderRadius: 2,
                                        mt: 0.5,
                                        visibility: showBars ? undefined : 'hidden',
                                        ...(theme.palette.mode === 'dark' && {
                                            bgcolor: alpha(theme.palette[barColor].main, 0.2),
                                        }),
                                    })} />
                            </Box>
                        ))}
                        <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">{differenceLabel}</Typography>
                            <Typography variant="body2" color={deltaColor(amounts, lowerIsBetter)} sx={{ ...numberStyle, fontWeight: 600 }}>
                                {signedMoney.format(amounts.recent - amounts.average)}
                            </Typography>
                        </Stack>
                    </Paper>
                ))}
            </Box>

            {[
                {
                    label: tr("Expenses"),
                    tables: Array.from(expensesByCategory, ([category, rows]) => ({
                        category,
                        rows,
                        total: rows.reduce<Amounts>((sum, row) => ({
                            recent: sum.recent + row.recent,
                            average: sum.average + row.average,
                        }), { recent: 0, average: 0 }),
                    })).sort((a, b) => b.total.average - a.total.average),
                    transactionType: 'EXPENSE' as const, accent: 'error' as const,
                },
                {
                    label: tr("Income"), tables: income.rows.length ? [{ category: null, rows: income.rows, total: income }] : [],
                    transactionType: 'INCOME' as const, accent: 'success' as const,
                },
            ].map(({ label, tables, transactionType, accent }) => tables.length > 0 && (
                <Box key={label} component="section" aria-label={label}>
                    <Typography component="h2" variant="subtitle1" color={`${accent}.main`} sx={{ fontWeight: 700, mb: 0.75 }}>
                        {label}
                    </Typography>
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 26rem), 1fr))',
                        gap: 2,
                        alignItems: 'start',
                    }}>
                        {tables.map(({ category, rows, total }) => (
                            <Box key={category ?? label} sx={{ minWidth: 0, maxWidth: PANEL_MAX_WIDTH }}>
                                {category !== null && (
                                    <Typography component="h3" variant="subtitle2" sx={(theme) => {
                                        const color = expenseCategoryColors.get(category);
                                        return {
                                            fontWeight: 700,
                                            mb: 0.5,
                                            color: color ? readableTextColor(color, theme.palette.background.default) : 'text.primary',
                                        };
                                    }}>
                                        {category}
                                    </Typography>
                                )}
                                <TableContainer component={Paper} variant="outlined">
                                    <Table size="small" aria-label={category === null ? label : `${label} · ${category}`}
                                        sx={{ '& .MuiTableCell-root': { px: { xs: 1, sm: 2 } } }}>
                                        <TableHead>
                                            <TableRow sx={(theme) => ({ bgcolor: alpha(theme.palette[accent].main, 0.1) })}>
                                                <TableCell scope="col">{tr("Subcategory")}</TableCell>
                                                <TableCell scope="col" align="right" aria-label={averageLabel}
                                                    sx={{ color: 'secondary.main', whiteSpace: 'nowrap' }}>{tr("12m avg")}</TableCell>
                                                <TableCell scope="col" align="right" aria-label={recentLabel}
                                                    sx={{ color: 'primary.main', whiteSpace: 'nowrap' }}>{tr("30d")}</TableCell>
                                                <TableCell scope="col" align="right">{differenceLabel}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {rows.map((row) => {
                                                const context = subcategoryContext[transactionType].get(row.key);
                                                const categoryColor = context?.categoryEffectiveHexColor || undefined;
                                                const subcategoryColor = context?.subcategoryEffectiveHexColor || context?.subcategoryHexColor || undefined;
                                                const filters = context && { categoryId: context.categoryId, subcategoryId: context.subcategoryId };
                                                const rowId = `${transactionType}-${context?.subcategoryId ?? row.key}`;
                                                const recentSelection: ExpenseCellSelection = {
                                                    heading: `${row.subcategory} · ${recentLabel}`, filters, transactionType,
                                                    range: recentDates, reportedAmount: row.recent, annualBudgetAmount: row.recentAnnualBudget,
                                                };
                                                const averageSelection: ExpenseCellSelection = {
                                                    heading: `${row.subcategory} · ${averageLabel}`, filters, transactionType,
                                                    range: baselineDates, reportedAmount: row.average * report.baseline.monthsCount,
                                                    averageMonths: report.baseline.monthsCount,
                                                };
                                                const labelContent = (
                                                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', textAlign: 'left' }}>
                                                        <Box component="span" aria-hidden sx={{
                                                            width: 8, height: 8, flexShrink: 0, borderRadius: '50%',
                                                            bgcolor: subcategoryColor ?? categoryColor ?? `${accent}.main`,
                                                        }} />
                                                        <Box component="span">
                                                            <Box component="span" sx={(theme) => ({
                                                                fontWeight: 700,
                                                                color: subcategoryColor
                                                                    ? readableTextColor(subcategoryColor, theme.palette.background.paper)
                                                                    : 'text.primary',
                                                            })}>{row.subcategory}</Box>
                                                            {category === null && (
                                                                <Typography component="span" variant="caption" sx={(theme) => ({
                                                                    display: 'block',
                                                                    color: categoryColor
                                                                        ? readableTextColor(categoryColor, theme.palette.background.paper)
                                                                        : 'text.secondary',
                                                                })}>
                                                                    {row.category}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </Stack>
                                                );

                                                function amountCell(period: 'recent' | 'average', selection: ExpenseCellSelection) {
                                                    const amount = money.format(row[period]);
                                                    return (
                                                        <TableCell align="right" sx={{
                                                            ...numberStyle,
                                                            color: period === 'recent'
                                                                ? recentAmountColor(row, transactionType === 'EXPENSE')
                                                                : undefined,
                                                        }}>
                                                            {filters ? (
                                                                <ExpensePreviewTrigger id={`${rowId}-${period}`} preview={preview}
                                                                    ariaLabel={`${selection.heading} · ${amount}`} selection={selection} compact>
                                                                    {amount}
                                                                </ExpensePreviewTrigger>
                                                            ) : amount}
                                                        </TableCell>
                                                    );
                                                }

                                                function showRecentOnHover(event: PointerEvent<HTMLElement>) {
                                                    if (filters && event.pointerType === 'mouse') {
                                                        preview.show(event.currentTarget, recentSelection, 'hover');
                                                    }
                                                }

                                                return (
                                                    <TableRow key={row.key} hover onPointerEnter={showRecentOnHover}
                                                        onPointerLeave={(event) => {
                                                            if (event.pointerType === 'mouse') preview.scheduleClose();
                                                        }}
                                                        sx={(theme) => {
                                                            const color = categoryColor ?? theme.palette[accent].main;
                                                            return {
                                                                ...differenceBar(row, transactionType === 'EXPENSE', theme),
                                                                bgcolor: alpha(color, 0.045),
                                                                '&.MuiTableRow-hover:hover, &:focus-within': { bgcolor: alpha(color, 0.13) },
                                                                '& > :first-of-type': { borderInlineStart: `3px solid ${color}` },
                                                            };
                                                        }}>
                                                        <TableCell component="th" scope="row">
                                                            {filters ? (
                                                                <ExpensePreviewTrigger id={`${rowId}-name`} preview={preview}
                                                                    ariaLabel={recentSelection.heading} selection={recentSelection} align="left" compact>
                                                                    {labelContent}
                                                                </ExpensePreviewTrigger>
                                                            ) : labelContent}
                                                        </TableCell>
                                                        {amountCell('average', averageSelection)}
                                                        {amountCell('recent', recentSelection)}
                                                        <TableCell align="right" sx={numberStyle} onPointerEnter={showRecentOnHover}>
                                                            {renderDifference(row, transactionType === 'EXPENSE')}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                        <TableFooter>
                                            <TableRow sx={(theme) => ({
                                                ...differenceBar(total, transactionType === 'EXPENSE', theme),
                                                bgcolor: alpha(theme.palette[accent].main, 0.1),
                                                '& > .MuiTableCell-root': {
                                                    typography: 'body2',
                                                    fontWeight: 700,
                                                    color: 'text.primary',
                                                    borderTop: 1,
                                                    borderColor: 'divider',
                                                    borderBottom: 0,
                                                },
                                            })}>
                                                <TableCell component="th" scope="row">{tr("Total")}</TableCell>
                                                <TableCell align="right" sx={numberStyle}>{money.format(total.average)}</TableCell>
                                                <TableCell align="right" sx={numberStyle}>
                                                    <Box component="span" sx={{ color: recentAmountColor(total, transactionType === 'EXPENSE') }}>
                                                        {money.format(total.recent)}
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="right" sx={numberStyle}>
                                                    {renderDifference(total, transactionType === 'EXPENSE')}
                                                </TableCell>
                                            </TableRow>
                                        </TableFooter>
                                    </Table>
                                </TableContainer>
                            </Box>
                        ))}
                    </Box>
                </Box>
            ))}
            <ExpenseTransactionPreview preview={preview} teamId={teamId} money={money}
                dateFormatter={previewDateFormatter} fetchRange={preview.active?.selection.range} />
            {!expenses.rows.length && !income.rows.length && <Alert severity="info">{tr("No data")}</Alert>}
            <Typography variant="caption" color="text.secondary">
                {tr("Uses ongoing transactions and prorated annual budgets. One-off items are excluded.")}
            </Typography>
        </Stack>
    );
}
