import { formatMonthShort } from '@/i18n/formatters';
import { translate as tr } from '@/i18n/translate';
type TransactionType = 'INCOME' | 'EXPENSE';

type Row = {
    year?: number;
    monthNumber: number;
    monthName: string;
    category: string;
    subcategory: string;
    value: number;
    transactionType?: TransactionType | null;
};

const MONTH_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;
const MONTH_LONG = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
] as const;

export type ReportMonthColumn = {
    key: string;
    header: string;
};

/** Stable year-month id, e.g. "2025-10". Falls back to the month name for older payloads. */
export function rowPeriodKey(row: { year?: number; monthNumber: number; monthName: string }): string {
    if (typeof row.year === 'number' && row.monthNumber >= 1 && row.monthNumber <= 12) {
        return `${row.year}-${String(row.monthNumber).padStart(2, '0')}`;
    }
    return row.monthName;
}

/** Every month from start through end. Repeated calendar months include the year in the header. */
export function columnsForRange(startMonth: string, endMonth: string): ReportMonthColumn[] {
    const [sYear, sMonth] = startMonth.split('-').map(Number);
    const [eYear, eMonth] = endMonth.split('-').map(Number);
    if (!sYear || !sMonth || !eYear || !eMonth) return [];

    const slots: { key: string; year: number; month: number }[] = [];
    let year = sYear;
    let month = sMonth;
    while (year < eYear || (year === eYear && month <= eMonth)) {
        slots.push({
            key: `${year}-${String(month).padStart(2, '0')}`,
            year,
            month,
        });
        month += 1;
        if (month === 13) {
            month = 1;
            year += 1;
        }
    }

    const counts = new Map<number, number>();
    for (const slot of slots) counts.set(slot.month, (counts.get(slot.month) ?? 0) + 1);

    return slots.map((slot) => {
        const short = formatMonthShort(slot.month).toLocaleUpperCase();
        const repeats = (counts.get(slot.month) ?? 0) > 1;
        return {
            key: slot.key,
            header: repeats ? `${short} ${String(slot.year).slice(2)}` : short,
        };
    });
}

/** Year-month columns when rows carry a year; otherwise one column per calendar month name. */
export function columnsForReport(report: { startMonth?: string; endMonth?: string; expenses?: Row[] }): ReportMonthColumn[] {
    const rows = report.expenses ?? [];
    const hasYear = rows.some((row) => typeof row.year === 'number');
    if (hasYear && report.startMonth && report.endMonth) {
        return columnsForRange(report.startMonth, report.endMonth);
    }
    if (report.startMonth && report.endMonth) {
        return legacyMonthColumns(report.startMonth, report.endMonth);
    }
    return monthsOrder(rows).map((key) => ({
        key,
        header: formatPeriodLabel(key).slice(0, 3),
    }));
}

function legacyMonthColumns(startMonth: string, endMonth: string): ReportMonthColumn[] {
    const [sYear, sMonth] = startMonth.split('-').map(Number);
    const [eYear, eMonth] = endMonth.split('-').map(Number);
    if (!sYear || !sMonth || !eYear || !eMonth) return [];

    const out: ReportMonthColumn[] = [];
    const seen = new Set<string>();
    let year = sYear;
    let month = sMonth;
    while (year < eYear || (year === eYear && month <= eMonth)) {
        const name = MONTH_LONG[month - 1];
        if (!seen.has(name)) {
            seen.add(name);
            out.push({ key: name, header: formatMonthShort(month).toLocaleUpperCase() });
        }
        month += 1;
        if (month === 13) {
            month = 1;
            year += 1;
        }
    }
    return out;
}

export function formatPeriodLabel(key: string): string {
    const match = /^(\d{4})-(\d{2})$/.exec(key);
    if (!match) {
        const monthIndex = MONTH_LONG.indexOf(key as typeof MONTH_LONG[number]);
        return monthIndex >= 0 ? formatMonthShort(monthIndex + 1).toLocaleUpperCase() : key;
    }
    const month = Number(match[2]);
    const short = month >= 1 && month <= 12 ? formatMonthShort(month).toLocaleUpperCase() : key;
    return `${short} ${match[1].slice(2)}`;
}

type Report = {
    expenses: Row[];
    startMonth: string;
    endMonth: string;
    monthsCount: number;
    monthlyIncomePerMonth?: number | null;
};

/** Legacy personal-db income category name; used only when API rows lack transactionType. */
const LEGACY_INCOME_CATEGORY = 'Έσοδα';

function isIncomeRow(row: Row): boolean {
    if (row.transactionType) return row.transactionType === 'INCOME';
    return row.category === LEGACY_INCOME_CATEGORY;
}

export function splitIncomeExpenses(rows: Row[]) {
    const income = rows.filter(isIncomeRow);
    const expenses = rows.filter(r => !isIncomeRow(r));
    return { income, expenses };
}

export function monthsOrder(rows: Row[]) {
    const map = new Map<string, { year: number; month: number }>();
    for (const r of rows) {
        const key = rowPeriodKey(r);
        if (!map.has(key)) map.set(key, { year: r.year ?? 0, month: r.monthNumber });
    }
    return [...map.entries()]
        .sort((a, b) => (a[1].year - b[1].year) || (a[1].month - b[1].month) || a[0].localeCompare(b[0]))
        .map(([key]) => key);
}

export function sumBy<T>(xs: T[], f: (x:T)=>number) {
    return xs.reduce((a,x)=>a+(f(x)||0), 0);
}

export function groupBy<T,K extends string|number>(xs: T[], key: (x:T)=>K) {
    const m = new Map<K,T[]>();
    xs.forEach(x => {
        const k = key(x);
        const arr = m.get(k);
        if (arr) arr.push(x); else m.set(k,[x]);
    });
    return m;
}

// KPI aggregates
export function kpis(report: Report) {
    const { income, expenses } = splitIncomeExpenses(report.expenses);
    const months = monthsOrder(report.expenses);
    const totalIncome = sumBy(income, r => r.value);
    const totalExpenses = sumBy(expenses, r => r.value);
    const net = totalIncome - totalExpenses;

    const byMonthIncome = groupBy(income, r => rowPeriodKey(r));
    const byMonthExpense = groupBy(expenses, r => rowPeriodKey(r));
    const monthNets = months.map(m => {
        const inc = sumBy(byMonthIncome.get(m) ?? [], r => r.value);
        const exp = sumBy(byMonthExpense.get(m) ?? [], r => r.value);
        return { month: m, net: inc - exp, inc, exp };
    });

    const byCat = groupBy(expenses, r => r.category);
    const catTotals = [...byCat.entries()].map(([cat, rows]) => ({
        category: cat,
        total: sumBy(rows, r=>r.value)
    })).sort((a,b)=>b.total-a.total);

    const biggestMonthKey = [...monthNets].sort((a,b)=>b.exp-a.exp)[0]?.month ?? months[0];
    const biggestMonth = biggestMonthKey ? formatPeriodLabel(biggestMonthKey) : '';
    const biggestCategory = catTotals[0]?.category ?? '-';

    return {
        months,
        totalIncome, totalExpenses, net,
        avgIncomePerMonth: totalIncome / Math.max(1, months.length),
        avgExpensePerMonth: totalExpenses / Math.max(1, months.length),
        biggestMonth, biggestCategory,
        monthNets,
        topCategories: catTotals.slice(0,5),
    };
}

// Chart datasets
export function stackedExpenseByCategory(report: Report) {
    const months = monthsOrder(report.expenses);
    const { expenses } = splitIncomeExpenses(report.expenses);
    const byCat = groupBy(expenses, r => r.category);

    const datasets = [...byCat.keys()].sort().map(cat => {
        const rows = byCat.get(cat)!;
        const byMonth = groupBy(rows, r => rowPeriodKey(r));
        const data = months.map(m => sumBy(byMonth.get(m) ?? [], r => r.value));
        return {
            type: 'bar' as const,
            label: cat,
            data,
            stack: 'total',
            borderWidth: 4,
        };
    });

    return { labels: months, datasets };
}

export function incomeGuideDataset(report: Report, labels: string[]) {
    const y = report.monthlyIncomePerMonth ?? null;
    if (y == null) return null;
    return {
        type: 'line' as const,
        label: tr("Income guide"),
        data: labels.map(() => report.monthlyIncomePerMonth),
        borderColor: '#000',       // black
        backgroundColor: '#000',
        borderWidth: 3,            // thicker
        pointRadius: 0,            // no points
        fill: false,
        order: 99,                 // on top
        offset: false,             // align with edges, not centers
    };
}

export function netPerMonthSeries(report: Report) {
    const { monthNets, months } = kpis(report);
    return {
        labels: months,
        datasets: [{
            type: 'line' as const,
            label: tr("Net"),
            data: monthNets.map(x => x.net),
            borderWidth: 2,
            fill: false,
            pointRadius: 3,
            tension: 0.2,
        }]
    };
}

export function topCategoriesSeries(report: Report) {
    const { topCategories } = kpis(report);
    return {
        labels: topCategories.map(c => c.category),
        datasets: [{
            type: 'bar' as const,
            label: tr("Total"),
            data: topCategories.map(c => c.total),
            borderWidth: 1,
        }]
    };
}

// Pivot for table: category -> subcategory -> month -> value
export function pivotByCatSubcatMonth(report: Report) {
    const months = monthsOrder(report.expenses);
    const { expenses } = splitIncomeExpenses(report.expenses);
    const byCat = groupBy(expenses, r => r.category);

    const table = [...byCat.entries()].map(([cat, rows]) => {
        const bySub = groupBy(rows, r => r.subcategory);
        const subs = [...bySub.entries()].map(([sub, subRows]) => {
            const byMonth = groupBy(subRows, r => rowPeriodKey(r));
            const row = Object.fromEntries(months.map(m => [m, sumBy(byMonth.get(m) ?? [], r => r.value)]));
            const total = Object.values(row).reduce((a:any,b:any)=>a+(b as number), 0);
            return { subcategory: sub, ...row, total };
        }).sort((a,b)=>b.total-a.total);

        const subtotal = subs.reduce((acc, s) => acc + (s.total as number), 0);
        return { category: cat, rows: subs, subtotal };
    }).sort((a,b)=>b.subtotal-a.subtotal);

    return { months, table };
}
