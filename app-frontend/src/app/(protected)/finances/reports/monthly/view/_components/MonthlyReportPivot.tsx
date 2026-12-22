'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Divider,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    useTheme,
} from '@mui/material';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ShowChartRoundedIcon from '@mui/icons-material/ShowChartRounded';
import { columnsForReport, pivotByCatSubcatMonth } from '@/lib/logic-utils/utils/monthly-report-transforms';
import type { MonthlyReportDto } from '@/app/(protected)/finances/_types/monthly-report-types';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import ExpenseTransactionPreview, {
    ExpensePreviewTrigger, useExpenseTransactionPreview,
} from '@/app/(protected)/finances/_components/ExpenseTransactionPreview';
import {
    expenseMonthRange, reportDateFormatter, type ExpenseDateRange, type ExpenseTransactionFilters,
} from '@/app/(protected)/finances/_utils/expense-transaction-preview';
import { useMeContext } from '@/contexts/me-context';
import { useT } from '@/i18n/I18nProvider';
import { Z_LOCAL_STICKY, Z_LOCAL_STICKY_HEADER } from '@/lib/zIndex';
import { readableTextColor } from '@/lib/ui/contrast';

const slugify = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

function buildTxUrl(opts: {
    categoryId?: string | null;
    subcategoryId?: string | null;
    dateFrom: string;
    dateTo: string;
}): string {
    const sp = new URLSearchParams();
    if (opts.categoryId) sp.set('categoryId', opts.categoryId);
    if (opts.subcategoryId) sp.set('subcategoryId', opts.subcategoryId);
    sp.set('dateFrom', opts.dateFrom);
    sp.set('dateTo', opts.dateTo);
    return `/finances/transactions/ongoing/all?${sp.toString()}`;
}

/** Green (below row monthly avg) → neutral → red (above avg). */
function monthHeatBg(value: number, avg: number, maxAbsDev: number, isDark: boolean): string | undefined {
    if (maxAbsDev <= 0) return undefined;
    const text2 = Math.max(-1, Math.min(1, (value - avg) / maxAbsDev));
    if (Math.abs(text2) < 0.04) return undefined;

    const sat = 42 + Math.abs(text2) * 28;
    const light = isDark ? 18 + Math.abs(text2) * 8 : 90 - Math.abs(text2) * 10;
    if (text2 > 0) return `hsl(4, ${sat}%, ${light}%)`;
    return `hsl(142, ${sat}%, ${light}%)`;
}

function rowMonthHeatStats(monthValues: number[], total: number) {
    const monthAvg = monthValues.length > 0 ? total / monthValues.length : 0;
    const maxAbsDev = Math.max(...monthValues.map((v) => Math.abs(v - monthAvg)), 0);
    return { monthAvg, maxAbsDev };
}

export function MonthlyReportPivot({ report, moneyFormatter }: { report: MonthlyReportDto; moneyFormatter: Intl.NumberFormat }) {
    const searchParams = useSearchParams();
    const cellIdPrefix = React.useId();
    const { activeTeamId, userContextData } = useMeContext();
    const timeZone = userContextData?.currentUser.timezone;
    const dateFormatter = React.useMemo(() => reportDateFormatter(timeZone), [timeZone]);
    const preview = useExpenseTransactionPreview();
    const translate = useT();
    const reportQuery = searchParams.toString();
    const historyChartHref = (categoryId: string) =>
        `/finances/reports/history-chart/${encodeURIComponent(categoryId)}${reportQuery ? `?${reportQuery}` : ''}`;

    const { months: rawMonths, table } = pivotByCatSubcatMonth(report);

    const columns = React.useMemo(() => {
        const ranged = columnsForReport(report);
        if (ranged.length > 0) return ranged;
        return rawMonths.map((key: string) => ({ key, header: key.slice(0, 3) }));
    }, [report, rawMonths]);

    const months = columns.map((column) => column.key);
    const monthColWidth = columns.some((column) => column.header.length > 3) ? 64 : 48;

    const money = (n: number) => n === 0 ? '—' : moneyFormatter.format(n);

    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { categories, subcategories, categoryById, subcategoryById } = useFinances();

    const getFirstCategoryIdFromDisplayName = React.useCallback(
        (displayName?: string | null) =>
            displayName
                ? categories.find((c) => c.categoryDisplayName === displayName)?.categoryId ?? null
                : null,
        [categories]
    );

    const getFirstSubcategoryIdFromDisplayName = React.useCallback(
        (categoryId: string | null, displayName?: string | null) =>
            displayName
                ? subcategories.find((s) => s.categoryId === categoryId && s.subcategoryDisplayName === displayName)?.subcategoryId ?? null
                : null,
        [subcategories]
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

    const monthsCount = report.monthsCount || 1;
    const showMonthlyAverage = monthsCount > 1;

    /** Map each month label to { dateFrom, dateTo } based on report.startMonth offset. */
    const monthDateRanges = React.useMemo(() => {
        if (!report?.startMonth) return [];
        const [sYear, sMonth] = report.startMonth.split('-').map(Number);
        return months.map((_: string, i: number) => {
            const date = new Date(Date.UTC(sYear, sMonth - 1 + i, 1));
            return expenseMonthRange(date.getUTCFullYear(), date.getUTCMonth() + 1);
        });
    }, [report?.startMonth, months]);

    /** Full date range covering all months in the report. */
    const fullRange = React.useMemo(() => {
        if (!report?.startMonth || !report?.endMonth) return undefined;
        const [sYear, sMonth] = report.startMonth.split('-').map(Number);
        const [eYear, eMonth] = report.endMonth.split('-').map(Number);
        return {
            dateFrom: expenseMonthRange(sYear, sMonth).dateFrom,
            dateTo: expenseMonthRange(eYear, eMonth).dateTo,
        };
    }, [report?.startMonth, report?.endMonth]);

    const linkRange = fullRange ?? { dateFrom: '', dateTo: '' };

    function previewAmount(
        id: string, value: number, range: ExpenseDateRange | undefined,
        catId: string | null, subId?: string | null, averageMonths?: number,
    ) {
        const filters: ExpenseTransactionFilters | undefined = catId && subId !== null
            ? { categoryId: catId, subcategoryId: subId }
            : undefined;
        const href = value !== 0 && range
            ? buildTxUrl({ categoryId: catId, subcategoryId: subId, ...range })
            : undefined;
        return (
            <ExpensePreviewTrigger id={id} preview={preview} href={href} compact
                selection={{ range, filters, reportedAmount: value, averageMonths }}>
                {money(value / (averageMonths ?? 1))}
            </ExpensePreviewTrigger>
        );
    }

    return (
        <Box sx={{ mt: 2 }}>
            {table.map((section, categoryIndex) => {
                const categoryCellId = `${cellIdPrefix}-${categoryIndex}`;
                const slug = slugify(section.category);
                const catId = getFirstCategoryIdFromDisplayName(section.category);
                const catColor = colorForCategory(catId);

                const monthSums = months.map((m: string) =>
                    section.rows.reduce((acc: number, r: any) => acc + ((r[m] as number) || 0), 0)
                );
                const totalSum = section.rows.reduce(
                    (acc: number, r: any) => acc + ((r.total as number) || 0),
                    0
                );
                const { monthAvg: sumMonthAvg, maxAbsDev: sumMaxMonthDev } = rowMonthHeatStats(monthSums, totalSum);

                const sumCellLink = (href: string, label: string) => (
                    <Link
                        href={href}
                        style={{
                            color: 'inherit',
                            textDecoration: 'none',
                            display: 'block',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                    >
                        {label}
                    </Link>
                );

                return (
                    <Box key={section.category} sx={{ mb: 4 }}>
                        <Box id={`cat-${slug}`} sx={{ scrollMarginTop: '80px' }} />
                        {/* RESTORED: Compact header with Per-Year and Per-Month math */}
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 700,
                                color: catColor ? readableTextColor(catColor, theme.palette.background.default) : 'text.primary',
                                mb: 0.5,
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: 1
                            }}>
                            <Link
                                href={buildTxUrl({
                                    categoryId: catId,
                                    ...linkRange,
                                })}
                                style={{
                                    fontSize: '1rem',
                                    color: 'inherit',
                                    textDecoration: 'none',
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                            >
                                {section.category}
                            </Link>
                            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 12, alignSelf: 'center' }} />
                            <span style={{ opacity: 0.9 }}>{money(section.subtotal)}</span>

                            <Typography component="span" variant="caption" sx={{ opacity: 0.6, fontWeight: 400, ml: 1 }}>
                                €{moneyFormatter.format((section.subtotal / monthsCount) * 12)}{tr("/yr")}
                                {' • '}
                                €{moneyFormatter.format(section.subtotal / monthsCount)}{tr("/mo")}
                            </Typography>
                            {catId ? (
                                <IconButton
                                    component={Link}
                                    href={historyChartHref(catId)}
                                    size="small"
                                    aria-label={tr("Line chart for {0}", [section.category])}
                                    sx={{ ml: 0.25, color: catColor ? readableTextColor(catColor, theme.palette.background.default) : 'text.secondary' }}
                                >
                                    <ShowChartRoundedIcon fontSize="small" />
                                </IconButton>
                            ) : null}
                        </Typography>
                        <Box
                            data-table-scroll
                            sx={{
                                width: '100%',
                                overflowX: 'auto',
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: '4px',
                                bgcolor: 'background.paper'
                            }}
                        >
                            <Table
                                size="small"
                                sx={{
                                    tableLayout: 'fixed',
                                    '& th, & td': {
                                        whiteSpace: 'nowrap',
                                        px: 0.5,
                                        py: 0.4,
                                        fontSize: '0.75rem',
                                        borderRight: `1px solid ${theme.palette.divider}`,
                                        '&:last-child': { borderRight: 0 },
                                    },
                                }}
                            >
                                <colgroup>
                                    <col style={{ width: 140 }} />
                                    {months.map((monthKey) => (
                                        <col key={monthKey} style={{ width: monthColWidth }} />
                                    ))}
                                    <col style={{ width: monthColWidth }} />
                                    {showMonthlyAverage && <col style={{ width: monthColWidth }} />}
                                </colgroup>

                                <TableHead>
                                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                                        <TableCell
                                            sx={{
                                                position: 'sticky',
                                                left: 0,
                                                zIndex: Z_LOCAL_STICKY_HEADER,
                                                bgcolor: 'background.paper',
                                                fontWeight: 700,
                                                borderBottom: `2px solid ${theme.palette.divider}`,
                                                boxShadow: '2px 0 4px -2px rgba(0,0,0,0.15)',
                                            }}
                                        >

                                            {tr("Subcategory")}
                                        </TableCell>
                                        {columns.map((column) => (
                                            <TableCell key={column.key} align="right" sx={{ fontWeight: 700, borderBottom: `2px solid ${theme.palette.divider}` }}>
                                                {column.header}
                                            </TableCell>
                                        ))}
                                        <TableCell align="right" sx={{ fontWeight: 700, borderBottom: `2px solid ${theme.palette.divider}`, bgcolor: isDark ? 'grey.800' : 'grey.50' }}>

                                            {tr("Total")}
                                        </TableCell>
                                        {showMonthlyAverage && <TableCell align="right" sx={{ fontWeight: 700, borderBottom: `2px solid ${theme.palette.divider}` }}>{tr("Avg/mo")}</TableCell>}
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {section.rows.map((r, rowIndex) => {
                                        const subcategoryCellId = `${categoryCellId}-${rowIndex}`;
                                        const subId = getFirstSubcategoryIdFromDisplayName(catId, r.subcategory);
                                        const subColor = colorForSubcategory(subId);
                                        const rowMonthValues = months.map((m: string) => ((r as any)[m] as number) || 0);
                                        const { monthAvg: rowMonthAvg, maxAbsDev: rowMaxMonthDev } = rowMonthHeatStats(
                                            rowMonthValues,
                                            (r.total as number) || 0
                                        );

                                        const cellLink = (href: string, label: string) => (
                                            <Link
                                                href={href}
                                                style={{
                                                    color: 'inherit',
                                                    textDecoration: 'none',
                                                    display: 'block',
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                                            >
                                                {label}
                                            </Link>
                                        );

                                        return (
                                            <TableRow key={r.subcategory} hover>
                                                <TableCell
                                                    sx={{
                                                        position: 'sticky',
                                                        left: 0,
                                                        zIndex: Z_LOCAL_STICKY,
                                                        bgcolor: 'background.paper',
                                                        color: subColor ? readableTextColor(subColor, theme.palette.background.paper) : 'text.primary',
                                                        fontWeight: 600,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        boxShadow: '2px 0 4px -2px rgba(0,0,0,0.15)',
                                                        borderRight: `2px solid ${theme.palette.divider} !important`,
                                                    }}
                                                    title={r.subcategory}
                                                >
                                                    {cellLink(
                                                        buildTxUrl({ categoryId: catId, subcategoryId: subId, ...linkRange }),
                                                        r.subcategory
                                                    )}
                                                </TableCell>

                                                {months.map((m: string, mi: number) => {
                                                    const val = Number((r as Record<string, unknown>)[m]) || 0;
                                                    const range = monthDateRanges[mi];
                                                    const heatBg = monthHeatBg(val, rowMonthAvg, rowMaxMonthDev, isDark);
                                                    return (
                                                        <TableCell
                                                            key={m}
                                                            align="right"
                                                            sx={{
                                                                fontFamily: 'monospace',
                                                                letterSpacing: '-0.3px',
                                                                ...(heatBg ? { bgcolor: heatBg } : {}),
                                                            }}
                                                        >
                                                            {previewAmount(`${subcategoryCellId}-${mi}`, val, range, catId, subId)}
                                                        </TableCell>
                                                    );
                                                })}

                                                <TableCell align="right" sx={{ fontWeight: 700, bgcolor: 'action.hover', fontFamily: 'monospace' }}>
                                                    {previewAmount(`${subcategoryCellId}-total`, r.total, fullRange, catId, subId)}
                                                </TableCell>
                                                {showMonthlyAverage && (
                                                    <TableCell align="right" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                                                        {previewAmount(`${subcategoryCellId}-average`, r.total, fullRange, catId, subId, monthsCount)}
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        );
                                    })}

                                    <TableRow
                                        sx={{
                                            bgcolor: 'action.hover',
                                            '& td': { borderTop: `2px solid ${theme.palette.divider}` },
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                position: 'sticky',
                                                left: 0,
                                                zIndex: Z_LOCAL_STICKY,
                                                bgcolor: (t) =>
                                                    t.palette.mode === 'light'
                                                        ? t.palette.grey[50]
                                                        : t.palette.grey[800],
                                                fontWeight: 700,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                boxShadow: '2px 0 4px -2px rgba(0,0,0,0.15)',
                                                borderRight: `2px solid ${theme.palette.divider} !important`,
                                            }}
                                            title={translate('common.total')}
                                        >
                                            {sumCellLink(
                                                buildTxUrl({ categoryId: catId, ...linkRange }),
                                                translate('common.total')
                                            )}
                                        </TableCell>
                                        {months.map((m: string, mi: number) => {
                                            const val = monthSums[mi] ?? 0;
                                            const range = monthDateRanges[mi];
                                            const heatBg = monthHeatBg(val, sumMonthAvg, sumMaxMonthDev, isDark);
                                            return (
                                                <TableCell
                                                    key={m}
                                                    align="right"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontFamily: 'monospace',
                                                        letterSpacing: '-0.3px',
                                                        ...(heatBg ? { bgcolor: heatBg } : {}),
                                                    }}
                                                >
                                                    {previewAmount(`${categoryCellId}-subtotal-${mi}`, val, range, catId)}
                                                </TableCell>
                                            );
                                        })}
                                        <TableCell
                                            align="right"
                                            sx={{ fontWeight: 700, bgcolor: 'action.hover', fontFamily: 'monospace' }}
                                        >
                                            {previewAmount(`${categoryCellId}-total`, totalSum, fullRange, catId)}
                                        </TableCell>
                                        {showMonthlyAverage && (
                                            <TableCell align="right" sx={{ fontWeight: 700, bgcolor: 'action.hover', fontFamily: 'monospace' }}>
                                                {previewAmount(`${categoryCellId}-average`, totalSum, fullRange, catId, undefined, monthsCount)}
                                            </TableCell>
                                        )}
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </Box>
                    </Box>
                );
            })}
            <ExpenseTransactionPreview preview={preview} teamId={activeTeamId} money={moneyFormatter}
                dateFormatter={dateFormatter} fetchRange={fullRange} />
        </Box>
    );
}
