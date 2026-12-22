import type { MonthlyReportDto, MonthlyReportRow } from '@/app/(protected)/finances/_types/monthly-report-types';
import { groupBy, splitIncomeExpenses, sumBy } from '@/lib/logic-utils/utils/monthly-report-transforms';

export const DEFAULT_AVERAGE_MONTHS = 12;

export type ComparisonMonthRange = { startMonth: number; endMonth: number };
export const FULL_YEAR_MONTH_RANGE: ComparisonMonthRange = { startMonth: 1, endMonth: 12 };

export function isComparisonMonthRange(value: unknown): value is ComparisonMonthRange {
    if (!value || typeof value !== 'object' || !('startMonth' in value) || !('endMonth' in value)) return false;
    const { startMonth, endMonth } = value;
    return typeof startMonth === 'number' && typeof endMonth === 'number'
        && Number.isInteger(startMonth) && Number.isInteger(endMonth)
        && startMonth >= FULL_YEAR_MONTH_RANGE.startMonth
        && endMonth <= FULL_YEAR_MONTH_RANGE.endMonth
        && startMonth <= endMonth;
}

export function includesComparisonMonth(range: ComparisonMonthRange, month: number) {
    return month >= range.startMonth && month <= range.endMonth;
}

export type AverageMonthsByYear = Partial<Record<number, number>>;

export function isAverageMonthsByYear(value: unknown): value is AverageMonthsByYear {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
        && Object.values(value).every((months) =>
            typeof months === 'number' && Number.isInteger(months) && months >= 1 && months <= DEFAULT_AVERAGE_MONTHS);
}

export function superMarketExpenseMonths(report: MonthlyReportDto | undefined) {
    const { expenses } = splitIncomeExpenses(report?.expenses ?? []);
    const months = expenses
        .filter(({ category, subcategory, value, monthNumber }) =>
            category.trim().toLowerCase() === 'super market' && subcategory.trim().toLowerCase() === 'super market'
            && Number(value) > 0 && Number.isInteger(monthNumber) && monthNumber >= 1 && monthNumber <= DEFAULT_AVERAGE_MONTHS)
        .map(({ monthNumber }) => monthNumber);
    return new Set(months).size;
}

export type ExpenseMonth = { year: number; monthNumber: number; value: number; ongoingValue?: number };

function reportRowKey({ category, subcategory, monthNumber }: MonthlyReportRow) {
    return JSON.stringify([category, subcategory, monthNumber]);
}

export function expenseAverageParts(total: number, ongoingTotal: number, ongoingMonths: number) {
    const annualTotal = Math.round((total - ongoingTotal) * 100) / 100;
    if (ongoingMonths === DEFAULT_AVERAGE_MONTHS || ongoingTotal === 0) {
        return [{ amount: total, months: DEFAULT_AVERAGE_MONTHS }];
    }
    const ongoing = { amount: ongoingTotal, months: ongoingMonths };
    return annualTotal === 0 ? [ongoing] : [ongoing, { amount: annualTotal, months: DEFAULT_AVERAGE_MONTHS }];
}

export function expenseYearRows(years: number[], expenses: ExpenseMonth[], range = FULL_YEAR_MONTH_RANGE) {
    const expensesByYear = groupBy(expenses, (expense) => expense.year);
    return [...years].sort((a, b) => b - a).map((year) => {
        const months = Array<number>(range.endMonth - range.startMonth + 1).fill(0);
        let ongoingTotal = 0;
        for (const { monthNumber, value, ongoingValue = value } of expensesByYear.get(year) ?? []) {
            if (Number.isInteger(monthNumber) && includesComparisonMonth(range, monthNumber)) {
                months[monthNumber - range.startMonth] += Number(value) || 0;
                ongoingTotal += Number(ongoingValue) || 0;
            }
        }
        const total = sumBy(months, (amount) => amount);
        return { year, months, total, ongoingTotal };
    });
}

export function yearlyExpenseBreakdown(
    years: number[],
    reports: Record<number, MonthlyReportDto | undefined>,
    ongoingReports: ReadonlyMap<number, MonthlyReportDto>,
    range = FULL_YEAR_MONTH_RANGE,
) {
    const expenses = years.flatMap((year) => {
        const ongoingReport = ongoingReports.get(year);
        const ongoing = new Map(
            splitIncomeExpenses(ongoingReport?.expenses ?? []).expenses.map((row) => [reportRowKey(row), row.value])
        );
        return splitIncomeExpenses(reports[year]?.expenses ?? []).expenses
            .filter(({ monthNumber }) => includesComparisonMonth(range, monthNumber))
            .map((row) => ({
                ...row,
                year,
                ongoingValue: ongoingReport ? ongoing.get(reportRowKey(row)) ?? 0 : row.value,
            }));
    });
    const categories = Array.from(groupBy(expenses, (row) => row.category), ([name, rows]) => {
        const yearsForCategory = expenseYearRows(years, rows, range);
        const subcategories = Array.from(groupBy(rows, (row) => row.subcategory), ([name, subRows]) => {
            const yearsForSubcategory = expenseYearRows(years, subRows, range);
            return { name, rows: yearsForSubcategory, total: sumBy(yearsForSubcategory, (row) => row.total) };
        }).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
        return { name, rows: yearsForCategory, total: sumBy(yearsForCategory, (row) => row.total), subcategories };
    }).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    return { categories, grandTotalRows: expenseYearRows(years, expenses, range) };
}

export function expenseHeatPosition(amount: number, min: number, max: number) {
    return min === max ? undefined : (amount - min) / (max - min);
}
