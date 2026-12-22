import type { TxRow } from '../transactions/_components/types';

export type ExpenseDateRange = { dateFrom: string; dateTo: string };

export type ExpenseTransactionFilters = {
    categoryId: string;
    subcategoryId?: string;
    budgetEntryId?: string;
};

export type ExpenseAveragePart = { amount: number; months: number };
export type ExpensePreviewSubcategory = { name: string; color?: string | null };

export type ExpenseCellSelection = {
    heading?: string;
    transactionType?: NonNullable<TxRow['type']>;
    annualBudgetAmount?: number;
    range?: ExpenseDateRange;
    reportedAmount: number;
    averageMonths?: number;
    averageParts?: ExpenseAveragePart[];
    filters?: ExpenseTransactionFilters;
    resolveSubcategory?: (subcategoryId: string) => ExpensePreviewSubcategory | undefined;
};

export function expenseMonthRange(year: number, month: number): ExpenseDateRange {
    const period = `${year}-${String(month).padStart(2, '0')}`;
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return { dateFrom: `${period}-01`, dateTo: `${period}-${lastDay}` };
}

export function expenseCellTransactionsHref({ filters, range }: ExpenseCellSelection) {
    if (!filters || !range || filters.budgetEntryId === '') return undefined;
    const params = new URLSearchParams({ categoryId: filters.categoryId, type: 'EXPENSE', ...range });
    if (filters.subcategoryId) params.set('subcategoryId', filters.subcategoryId);
    if (filters.budgetEntryId) params.set('budgetEntryId', filters.budgetEntryId);
    return `/finances/transactions/ongoing/all?${params}`;
}

/** The browse API and monthly report can use different time zones for day boundaries. */
export function padExpenseDateRange({ dateFrom, dateTo }: ExpenseDateRange): ExpenseDateRange {
    function shift(date: string, days: number) {
        const utc = new Date(date);
        utc.setUTCDate(utc.getUTCDate() + days);
        return utc.toISOString().slice(0, 10);
    }

    return { dateFrom: shift(dateFrom, -2), dateTo: shift(dateTo, 2) };
}

export function reportDateFormatter(timeZone: string | undefined) {
    return new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
}

export function reportDate(value: string, formatter: Intl.DateTimeFormat) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : formatter.format(date);
}

export function transactionsForExpenseCell(
    transactions: TxRow[],
    { filters, range }: ExpenseCellSelection,
    formatter: Intl.DateTimeFormat,
) {
    if (!filters || !range) return [];
    return transactions
        .filter((tx) => {
            if (tx.categoryId !== filters.categoryId ||
                (filters.subcategoryId && tx.subcategoryId !== filters.subcategoryId) ||
                (filters.budgetEntryId !== undefined && (tx.budgetEntryId ?? '') !== filters.budgetEntryId)) return false;
            const date = reportDate(tx.transactionDate, formatter);
            return date >= range.dateFrom && date <= range.dateTo;
        })
        .sort((a, b) => Math.abs(Number(b.amount)) - Math.abs(Number(a.amount)));
}

export function expenseTotalsByNote(transactions: (Pick<TxRow, 'note' | 'amount'> & { subcategory?: ExpensePreviewSubcategory })[]) {
    const totals = new Map<string, { amount: number; subcategories: Map<string, ExpensePreviewSubcategory> }>();
    for (const transaction of transactions) {
        const note = transaction.note?.trim() ?? '';
        const total = totals.get(note) ?? { amount: 0, subcategories: new Map<string, ExpensePreviewSubcategory>() };
        total.amount += Math.abs(Number(transaction.amount));
        if (transaction.subcategory) total.subcategories.set(transaction.subcategory.name, transaction.subcategory);
        totals.set(note, total);
    }

    return Array.from(totals, ([note, { amount, subcategories }]) => ({
        note, amount, subcategories: [...subcategories.values()],
    })).sort((a, b) => b.amount - a.amount);
}
