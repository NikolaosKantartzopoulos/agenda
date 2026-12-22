'use client';

import { useId, useMemo, useState } from 'react';
import {
    Alert, Box, Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow,
    ToggleButton, ToggleButtonGroup, Typography, useTheme,
} from '@mui/material';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import ExpenseTransactionPreview, {
    ExpensePreviewTrigger, useExpenseTransactionPreview,
} from '@/app/(protected)/finances/_components/ExpenseTransactionPreview';
import {
    expenseCellTransactionsHref, expenseMonthRange, reportDateFormatter,
    type ExpenseTransactionFilters,
} from '@/app/(protected)/finances/_utils/expense-transaction-preview';
import type { MonthlyReportDto } from '@/app/(protected)/finances/_types/monthly-report-types';
import { intlLocale } from '@/i18n/locale';
import { useI18n } from '@/i18n/I18nProvider';
import { translate as tr } from '@/i18n/translate';
import { pivotByCatSubcatMonth, sumBy } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { readableTextColor } from '@/lib/ui/contrast';
import { useMonthlyReport } from '../useMonthlyReport';

export default function MonthlyReportMonthPage() {
    const { month } = useParams<{ month: string }>();
    const query = useSearchParams().toString();
    const { report, loading, error } = useMonthlyReport();
    const inRange = report && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
        month >= report.startMonth && month <= report.endMonth;

    return (
        <Stack spacing={2} sx={{ maxWidth: 900, mx: 'auto', p: 2 }}>
            <Button component={Link} href={`/finances/reports/monthly/view?${query}`}
                size="small" sx={{ alignSelf: 'flex-start' }}>
                {tr("Back to monthly report")}
            </Button>
            {loading ? <LoadingSpinner centered /> : error || !report ? (
                <Alert severity="error">{error?.message || tr("Couldn’t load the report")}</Alert>
            ) : inRange ? (
                <MonthlyExpenseTable key={month} report={report} month={month} />
            ) : (
                <Alert severity="warning">{tr("This month is outside the report range.")}</Alert>
            )}
        </Stack>
    );
}

function MonthlyExpenseTable({ report, month }: { report: MonthlyReportDto; month: string }) {
    const headingId = useId();
    const [sort, setSort] = useState<'category' | 'amount'>('category');
    const preview = useExpenseTransactionPreview();
    const { activeTeamId, userContextData } = useMeContext();
    const { categories, subcategories } = useFinances();
    const { locale } = useI18n();
    const theme = useTheme();
    const paperColor = theme.palette.background.paper;
    const { table } = useMemo(() => pivotByCatSubcatMonth(report), [report]);
    const sections = useMemo(() => table.map((section, categoryIndex) => {
        const category = categories.find((item) =>
            item.categoryDisplayName === section.category && item.categoryTransactionType !== 'INCOME');
        const categoryColor = category?.effectiveHexColor;
        const rows = section.rows.map((row, rowIndex) => {
            const subcategory = category && subcategories.find((item) =>
                item.categoryId === category.categoryId && item.subcategoryDisplayName === row.subcategory);
            return {
                id: `${categoryIndex}-${rowIndex}`,
                category: section.category,
                categoryColor,
                subcategory: row.subcategory,
                subcategoryColor: subcategory?.subcategoryEffectiveHexColor,
                amount: Number((row as Record<string, unknown>)[month] ?? 0),
                filters: subcategory && { categoryId: subcategory.categoryId, subcategoryId: subcategory.subcategoryId },
            };
        });
        return {
            name: section.category,
            id: `${categoryIndex}-total`,
            categoryColor,
            filters: category && { categoryId: category.categoryId },
            rows,
            total: sumBy(rows, (row) => row.amount),
        };
    }), [table, month, categories, subcategories]);
    const byAmount = sort === 'amount';
    const groupedSections = useMemo(() => sections.flatMap((section) => {
        const rows = section.rows.filter((row) => row.amount !== 0);
        return rows.length > 0 ? [{ ...section, rows }] : [];
    }), [sections]);
    const sortedRows = useMemo(() => byAmount
        ? sections.flatMap(({ rows }) => rows).sort((a, b) => b.amount - a.amount)
        : [], [byAmount, sections]);
    const hasRows = byAmount ? sortedRows.length > 0 : groupedSections.length > 0;
    const [year, monthNumber] = month.split('-').map(Number);
    const range = expenseMonthRange(year, monthNumber);
    const heading = new Intl.DateTimeFormat(intlLocale(locale), {
        month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(range.dateFrom));
    const money = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 2 });
    const timeZone = userContextData?.currentUser.timezone;
    const dateFormatter = useMemo(() => reportDateFormatter(timeZone), [timeZone]);

    const labelColor = (color?: string | null) => color ? readableTextColor(color, paperColor) : 'text.primary';

    function amountCell(id: string, reportedAmount: number, filters?: ExpenseTransactionFilters) {
        const selection = { range, filters, reportedAmount };
        return (
            <TableCell align="right" data-amount>
                <ExpensePreviewTrigger id={`${headingId}-${id}`}
                    preview={preview} selection={selection} href={expenseCellTransactionsHref(selection)}>
                    {reportedAmount === 0 ? '—' : money.format(reportedAmount)}
                </ExpensePreviewTrigger>
            </TableCell>
        );
    }

    function detailRow(row: typeof sections[number]['rows'][number], categorySpan?: number) {
        return (
            <TableRow key={row.id} hover>
                {(byAmount || categorySpan) && (
                    <TableCell component={byAmount ? 'td' : 'th'} scope={byAmount ? undefined : 'rowgroup'}
                        rowSpan={categorySpan} sx={{
                            verticalAlign: 'top', fontWeight: 700, color: labelColor(row.categoryColor),
                        }}>
                        {row.category}
                    </TableCell>
                )}
                <TableCell component="th" scope="row" sx={{ fontWeight: 600, color: labelColor(row.subcategoryColor) }}>
                    {row.subcategory}
                </TableCell>
                {amountCell(row.id, row.amount, row.filters)}
            </TableRow>
        );
    }

    function categoryTotalRow(section: typeof sections[number]) {
        const color = labelColor(section.categoryColor);
        const borderColor = section.categoryColor ? color : theme.palette.divider;
        const horizontalBorder = `inset 0 1px ${borderColor}, inset 0 -1px ${borderColor}`;
        return (
            <TableRow key={section.name} data-category-total sx={{
                '& > *': { color, fontWeight: 700, bgcolor: 'background.paper', boxShadow: horizontalBorder },
                '& > :first-child': { boxShadow: `${horizontalBorder}, inset 1px 0 ${borderColor}` },
                '& > :last-child': { boxShadow: `${horizontalBorder}, inset -1px 0 ${borderColor}` },
            }}>
                <TableCell component="th" scope="row" colSpan={byAmount ? 2 : undefined}>
                    {byAmount ? section.name : tr("Category total", [], locale)}
                </TableCell>
                {amountCell(section.id, section.total, section.filters)}
            </TableRow>
        );
    }

    return (
        <Box component="section" aria-labelledby={headingId}>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                <Typography id={headingId} component="h1" variant="h6" sx={{ fontWeight: 700 }}>
                    {heading}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Typography id={`${headingId}-sort`} variant="body2">{tr("Sort by", [], locale)}</Typography>
                    <ToggleButtonGroup size="small" exclusive value={sort} aria-labelledby={`${headingId}-sort`}
                        onChange={(_, value: 'category' | 'amount' | null) => {
                            if (!value) return;
                            preview.close();
                            setSort(value);
                        }}>
                        <ToggleButton value="category">{tr("Category", [], locale)}</ToggleButton>
                        <ToggleButton value="amount">{tr("Amount", [], locale)}</ToggleButton>
                    </ToggleButtonGroup>
                </Stack>
            </Stack>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small" aria-labelledby={headingId} sx={{
                    '& th, & td': { px: 1, py: 0.5, fontSize: '0.8rem', overflowWrap: 'anywhere' },
                    '& thead th': { bgcolor: 'action.hover', fontWeight: 700 },
                    '& td[data-amount]': { p: 0, minWidth: 76, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' },
                    '& tbody + tbody > tr:first-of-type > *': { borderTop: 1, borderTopColor: 'divider' },
                }}>
                    <TableHead>
                        <TableRow>
                            <TableCell scope="col">{tr("Category", [], locale)}</TableCell>
                            <TableCell scope="col">{tr("Subcategory", [], locale)}</TableCell>
                            <TableCell scope="col" align="right" sortDirection={byAmount ? 'desc' : false}>
                                {tr("Amount", [], locale)}
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    {!hasRows ? (
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={3}>{tr("No expenses in this month.", [], locale)}</TableCell>
                            </TableRow>
                        </TableBody>
                    ) : byAmount ? (
                        <TableBody>{sortedRows.map((row) => detailRow(row))}</TableBody>
                    ) : groupedSections.map((section) => (
                        <TableBody key={section.name}>
                            {section.rows.map((row, index) => detailRow(row, index === 0 ? section.rows.length + 1 : undefined))}
                            {categoryTotalRow(section)}
                        </TableBody>
                    ))}
                    {byAmount && sections.length > 0 && (
                        <TableFooter>
                            <TableRow>
                                <TableCell component="th" colSpan={3}
                                    sx={{ color: 'text.primary', fontWeight: 700, bgcolor: 'action.hover' }}>
                                    {tr("Category totals", [], locale)}
                                </TableCell>
                            </TableRow>
                            {sections.map(categoryTotalRow)}
                        </TableFooter>
                    )}
                </Table>
            </TableContainer>
            <ExpenseTransactionPreview preview={preview} teamId={activeTeamId} money={money}
                dateFormatter={dateFormatter} fetchRange={range} />
        </Box>
    );
}
