import type { FinancialSubcategoryContextDto } from '@/lib/api/v1/finances/finances-types';
import type { MonthlyReportDto, MonthlyReportRow } from '../_types/monthly-report-types';

export type ComparisonRow = Pick<MonthlyReportRow, 'category' | 'subcategory' | 'transactionType' | 'value'> & { annualBudget?: true };
export type YearVsMonthReport = {
    baseline: MonthlyReportDto;
    recentRows: ComparisonRow[];
    recentStart: string;
    recentEnd: string;
    subcategories: FinancialSubcategoryContextDto[];
};

export type Amounts = { average: number; recent: number };
type SubcategoryComparison = Amounts & {
    category: string;
    subcategory: string;
    recentAnnualBudget: number;
};

export function subcategoryKey(category: string, subcategory: string) {
    return JSON.stringify([category, subcategory]);
}

export function comparePeriods(report: YearVsMonthReport) {
    const byKind = {
        EXPENSE: new Map<string, SubcategoryComparison>(),
        INCOME: new Map<string, SubcategoryComparison>(),
    };

    function addRows(rows: ComparisonRow[], period: keyof Amounts) {
        for (const { transactionType, category, subcategory, value, annualBudget } of rows) {
            const group = byKind[transactionType ?? 'EXPENSE'];
            const key = subcategoryKey(category, subcategory);
            const amounts = group.get(key) ?? { category, subcategory, average: 0, recent: 0, recentAnnualBudget: 0 };
            const cents = Math.round(value * 100);
            amounts[period] += cents;
            if (period === 'recent' && annualBudget) amounts.recentAnnualBudget += cents;
            group.set(key, amounts);
        }
    }

    addRows(report.baseline.expenses, 'average');
    addRows(report.recentRows, 'recent');

    function summarize(group: Map<string, SubcategoryComparison>) {
        const total = { average: 0, recent: 0 };
        const rows = [...group.entries()].map(([key, row]) => {
            total.average += row.average;
            total.recent += row.recent;
            return {
                ...row,
                key,
                average: row.average / (100 * report.baseline.monthsCount),
                recent: row.recent / 100,
                recentAnnualBudget: row.recentAnnualBudget / 100,
            };
        });
        rows.sort((a, b) => Math.abs(b.recent - b.average) - Math.abs(a.recent - a.average));

        return {
            rows,
            average: total.average / (100 * report.baseline.monthsCount),
            recent: total.recent / 100,
        };
    }

    const expenses = summarize(byKind.EXPENSE);
    const income = summarize(byKind.INCOME);
    const net = { average: income.average - expenses.average, recent: income.recent - expenses.recent };
    return { expenses, income, net };
}
