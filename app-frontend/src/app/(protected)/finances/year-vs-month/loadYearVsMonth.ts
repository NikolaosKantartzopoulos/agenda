import { getFinancesContext } from '@/lib/api/v1/finances/finances-api';
import type { FinancesContextResponse } from '@/lib/api/v1/finances/finances-types';
import { lastNFullMonths } from '@/lib/month-helpers';
import { buildMonthlyReport } from '../_api/monthly-report-api';
import { listTransactions } from '../_api/transactions-api';
import { listYearlyBudgetHeaders, listYearlyBudgetLines } from '../_api/yearly-budget-api';
import { padExpenseDateRange, reportDate, reportDateFormatter } from '../_utils/expense-transaction-preview';
import { DEFAULT_MONTHLY_REPORT_POLICIES } from '../reports/monthly-wizard/monthlyReportQuickHref';
import type { TxRow } from '../transactions/_components/types';
import type { ComparisonRow, YearVsMonthReport } from './comparison';

const DAYS_TO_COMPARE = 30;

export function comparisonPeriods(now: Date, formatter: Intl.DateTimeFormat) {
    const recentEnd = formatter.format(now);
    const today = new Date(recentEnd);
    const [startMonth, ...months] = lastNFullMonths(12, today);
    const coveredDays = new Map<string, number>();
    const cursor = new Date(today);
    cursor.setUTCDate(cursor.getUTCDate() - (DAYS_TO_COMPARE - 1));
    const recentStart = cursor.toISOString().slice(0, 10);

    for (let day = 0; day < DAYS_TO_COMPARE; day++) {
        const month = cursor.toISOString().slice(0, 7);
        coveredDays.set(month, (coveredDays.get(month) ?? 0) + 1);
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return { startMonth, endMonth: months[months.length - 1], recentStart, recentEnd, coveredDays };
}

export function recentComparisonRows(
    periods: ReturnType<typeof comparisonPeriods>,
    formatter: Intl.DateTimeFormat,
    transactions: TxRow[],
    context: FinancesContextResponse,
    plannedByYear: ReadonlyMap<number, ReadonlyMap<string, number>>,
): ComparisonRow[] {
    const { coveredDays, recentStart, recentEnd } = periods;
    const ongoingSubcategories = new Set(
        context.entries.filter((entry) => entry.frequency === 'ONGOING').map((entry) => entry.subcategoryId),
    );
    const subcategoryById = new Map(context.subcategories.map((subcategory) => [subcategory.subcategoryId, subcategory]));
    const rows: ComparisonRow[] = [];

    for (const tx of transactions) {
        const subcategory = subcategoryById.get(tx.subcategoryId ?? '');
        if (!subcategory || !ongoingSubcategories.has(subcategory.subcategoryId)) continue;
        const day = reportDate(tx.transactionDate, formatter);
        if (day < recentStart || day > recentEnd) continue;
        rows.push({
            category: subcategory.categoryDisplayName,
            subcategory: subcategory.subcategoryDisplayName,
            transactionType: tx.type ?? subcategory.categoryTransactionType,
            value: Math.abs(Number(tx.amount)),
        });
    }

    const annualEntries = context.entries.filter((entry) => entry.frequency === 'PER_YEAR');
    for (const [month, days] of coveredDays) {
        const [year, monthNumber] = month.split('-').map(Number);
        const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
        const planned = plannedByYear.get(year);
        for (const entry of annualEntries) {
            const annual = Number(planned?.get(entry.entryId)) || Number(entry.expectedAbsoluteAnnualAmount);
            const annualCents = Math.round(Math.abs(annual) * 100);
            const proratedCents = Math.round(annualCents * days / (12 * daysInMonth));
            rows.push({
                category: entry.categoryDisplayName,
                subcategory: entry.subcategoryDisplayName,
                transactionType: entry.categoryTransactionType,
                value: Math.sign(annual) * proratedCents / 100,
                annualBudget: true,
            });
        }
    }

    return rows;
}

async function loadPlannedAmounts(years: number[], signal: AbortSignal) {
    const budgetYears = new Set((await listYearlyBudgetHeaders({ signal })).map(({ fiscalYear }) => fiscalYear));
    const linedYears = years.filter((year) => budgetYears.has(year));
    return new Map(await Promise.all(linedYears.map(async (year) => {
        const lines = await listYearlyBudgetLines(year, { signal });
        return [year, new Map(lines.map(({ budgetEntryId, amountPlanned }) => [budgetEntryId, amountPlanned]))] as const;
    })));
}

export async function loadYearVsMonth(
    teamId: string,
    timeZone: string | undefined,
    signal: AbortSignal,
): Promise<YearVsMonthReport> {
    const formatter = reportDateFormatter(timeZone);
    const periods = comparisonPeriods(new Date(), formatter);
    const { startMonth, endMonth, recentStart, recentEnd, coveredDays } = periods;
    const years = [...new Set([...coveredDays.keys()].map((month) => Number(month.slice(0, 4))))];

    // The browse API uses server-local dates, so filter the padded result in the report's time zone.
    const padded = padExpenseDateRange({ dateFrom: recentStart, dateTo: recentEnd });
    const policies = DEFAULT_MONTHLY_REPORT_POLICIES;
    const [baseline, transactions, context, planned] = await Promise.all([
        buildMonthlyReport({
            range: { startMonth, endMonth },
            income: { perYearPolicy: policies.pyi, oneOffPolicy: policies.oi },
            expenses: { perYearPolicy: policies.pye, oneOffPolicy: policies.oe },
        }, { signal }),
        listTransactions('ongoing', { transactionDateFrom: padded.dateFrom, transactionDateTo: padded.dateTo, signal }),
        getFinancesContext(teamId, signal),
        loadPlannedAmounts(years, signal),
    ]);

    return {
        baseline,
        recentRows: recentComparisonRows(periods, formatter, transactions, context, planned),
        subcategories: context.subcategories,
        recentStart,
        recentEnd,
    };
}
