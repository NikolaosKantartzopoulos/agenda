import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { columnsForReport, groupBy, rowPeriodKey } from '@/lib/logic-utils/utils/monthly-report-transforms';
import type { FinancialBudgetEntryContextDto } from '@/lib/api/v1/finances/finances-types';

export type CategoryHistoryLineDataset = {
    type: 'line';
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
    borderWidth: number;
    pointRadius: number;
    tension: number;
    fill: boolean;
    order: number;
};

export type CategoryHistoryChartBuild =
    | { labels: string[]; datasets: []; empty: true }
    | { labels: string[]; datasets: CategoryHistoryLineDataset[]; empty: false };

export const SUB_PALETTE = [
    '#1565c0', '#6a1b9a', '#2e7d32', '#ef6c00', '#c62828', '#00695c', '#4527a0', '#558b2f',
];

export const OTHER_ALLOC_KEY = '__other__';

export function splitSubcategoryMonthAmongUsers(
    amount: number,
    subcategoryId: string,
    categoryId: string,
    allEntries: FinancialBudgetEntryContextDto[]
): Record<string, number> {
    const inSub = allEntries.filter((e) => e.categoryId === categoryId && e.subcategoryId === subcategoryId);
    if (inSub.length === 0) {
        return { [OTHER_ALLOC_KEY]: amount };
    }

    type Row = { key: string; w: number };
    let rows: Row[] = inSub.map((e) => ({
        key: e.budgetEntryTiedUserUsername ?? OTHER_ALLOC_KEY,
        w: Math.max(0, Number(e.expectedAbsoluteAnnualAmount) || 0),
    }));
    const weightSum = rows.reduce((s, r) => s + r.w, 0);
    if (weightSum === 0) {
        rows = inSub.map((e) => ({
            key: e.budgetEntryTiedUserUsername ?? OTHER_ALLOC_KEY,
            w: 1,
        }));
    }

    const weightByKey: Record<string, number> = {};
    for (const { key, w } of rows) {
        weightByKey[key] = (weightByKey[key] ?? 0) + w;
    }
    const tw = Object.values(weightByKey).reduce((a, b) => a + b, 0) || 1;
    const out: Record<string, number> = {};
    for (const [key, item] of Object.entries(weightByKey)) {
        out[key] = (amount * item) / tw;
    }
    return out;
}

export function lineChartOptions(title: string, euroTick: (value: string | number) => string) {
    return {
        responsive: true as const,
        maintainAspectRatio: false,
        interaction: { mode: 'index' as const, intersect: false },
        plugins: {
            title: { display: true, text: title },
            legend: { position: 'bottom' as const, labels: { boxWidth: 12 } },
            tooltip: {
                callbacks: {
                    label(ctx: { dataset: { label?: string }; parsed: { y: number } }) {
                        const num = Number(ctx.parsed.y);
                        const label = ctx.dataset.label ?? '';
                        return `${label}: €${num.toLocaleString(intlLocale(), { maximumFractionDigits: 2 })}`;
                    },
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: (value: string | number) => euroTick(value),
                },
            },
        },
    };
}

type ExpRow = { category: string; subcategory: string; monthName: string; monthNumber: number; year?: number; value: number };

export function buildSubcategoryChart(props: {
    report: { startMonth: string; endMonth: string; expenses?: ExpRow[] };
    categoryDisplayName: string;
    categoryColor: string;
    getSubcategoryId: (displayName: string) => string | null;
    subcategoryHex: (id: string) => string | undefined;
}): CategoryHistoryChartBuild {
    const { report, categoryDisplayName, categoryColor, getSubcategoryId, subcategoryHex } = props;
    const columns = columnsForReport(report);
    const labels = columns.map((column) => column.header);
    const labelIndex = new Map<string, number>();
    columns.forEach((column, i) => labelIndex.set(column.key, i));

    const rows = (report.expenses ?? []).filter((r) => r.category === categoryDisplayName);
    if (rows.length === 0) {
        return { labels, datasets: [], empty: true };
    }

    const total = new Array(labels.length).fill(0);
    for (const row of rows) {
        const idx = labelIndex.get(rowPeriodKey(row));
        if (idx === undefined) continue;
        total[idx] += Number(row.value || 0);
    }

    const bySub = groupBy(rows, (r: ExpRow) => r.subcategory);
    const subEntries = [...bySub.entries()].sort((a, b) => {
        const sum = (xs: ExpRow[]) => xs.reduce((s, x) => s + Number(x.value || 0), 0);
        return sum(b[1]) - sum(a[1]);
    });

    const datasets: CategoryHistoryLineDataset[] = [{
        type: 'line',
        label: tr("Total (category)"),
        data: total,
        borderColor: categoryColor,
        backgroundColor: categoryColor,
        borderWidth: 3,
        pointRadius: 4,
        tension: 0.2,
        fill: false,
        order: 0,
    }];

    subEntries.forEach(([subName, subRows], i) => {
        const data = new Array(labels.length).fill(0);
        for (const subRow of subRows) {
            const idx = labelIndex.get(rowPeriodKey(subRow));
            if (idx === undefined) continue;
            data[idx] += Number(subRow.value || 0);
        }
        const subId = getSubcategoryId(subName);
        const borderColor = (subId ? subcategoryHex(subId) : undefined) || SUB_PALETTE[i % SUB_PALETTE.length];
        datasets.push({
            type: 'line',
            label: subName,
            data,
            borderColor,
            backgroundColor: borderColor,
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.2,
            fill: false,
            order: 1 + i,
        });
    });

    return { labels, datasets, empty: false };
}

export function buildUserChart(props: {
    categoryId: string;
    report: { startMonth: string; endMonth: string; expenses?: ExpRow[] };
    categoryDisplayName: string;
    categoryColor: string;
    entries: FinancialBudgetEntryContextDto[];
    getSubcategoryId: (displayName: string) => string | null;
    labelForUser: (username: string) => string;
    colorForUser: (username: string) => string;
}): CategoryHistoryChartBuild | null {
    const {
        categoryId, report, categoryDisplayName, categoryColor, entries,
        getSubcategoryId, labelForUser, colorForUser,
    } = props;

    const hasTiedEntry = entries.some(
        (e) => e.categoryId === categoryId && Boolean(e.budgetEntryTiedUserUsername)
    );
    if (!hasTiedEntry) return null;

    const rows = (report.expenses ?? []).filter((r) => r.category === categoryDisplayName);
    if (rows.length === 0) return null;

    const columns = columnsForReport(report);
    const labels = columns.map((column) => column.header);
    const labelIndex = new Map<string, number>();
    columns.forEach((column, i) => labelIndex.set(column.key, i));

    const cells = new Map<string, { sub: string; period: string; total: number }>();
    for (const row of rows) {
        const period = rowPeriodKey(row);
        const key = `${row.subcategory}\t${period}`;
        const cur = cells.get(key) ?? { sub: row.subcategory, period, total: 0 };
        cur.total += Number(row.value || 0);
        cells.set(key, cur);
    }

    const accum: Record<string, number[]> = {};
    const ensure = (key: string) => {
        if (!accum[key]) accum[key] = new Array(labels.length).fill(0);
        return accum[key];
    };

    for (const { sub, period, total } of cells.values()) {
        const mi = labelIndex.get(period);
        if (mi === undefined || total === 0) continue;
        const subId = getSubcategoryId(sub);
        if (!subId) {
            ensure(OTHER_ALLOC_KEY)[mi] += total;
            continue;
        }
        const parts = splitSubcategoryMonthAmongUsers(total, subId, categoryId, entries);
        for (const [userKey, amt] of Object.entries(parts)) {
            ensure(userKey)[mi] += amt;
        }
    }

    const total = new Array(labels.length).fill(0);
    for (const row of rows) {
        const idx = labelIndex.get(rowPeriodKey(row));
        if (idx === undefined) continue;
        total[idx] += Number(row.value || 0);
    }

    const datasets: CategoryHistoryLineDataset[] = [{
        type: 'line',
        label: tr("Total (category)"),
        data: total,
        borderColor: categoryColor,
        backgroundColor: categoryColor,
        borderWidth: 3,
        pointRadius: 4,
        tension: 0.2,
        fill: false,
        order: 0,
    }];

    const otherColor = '#64748b';
    const keysWithData = Object.keys(accum).filter((k) => accum[k].reduce((a, b) => a + b, 0) > 1e-6);
    if (keysWithData.length === 0) return null;

    const keyed = keysWithData.map((key) => ({
        key,
        label: key === OTHER_ALLOC_KEY ? tr("Other") : labelForUser(key),
        data: accum[key],
        color: key === OTHER_ALLOC_KEY ? otherColor : colorForUser(key),
        sum: accum[key].reduce((a, b) => a + b, 0),
    }));
    keyed.sort((a, b) => {
        if (a.key === OTHER_ALLOC_KEY) return 1;
        if (b.key === OTHER_ALLOC_KEY) return -1;
        return b.sum - a.sum;
    });

    keyed.forEach((row, i) => {
        datasets.push({
            type: 'line',
            label: row.label,
            data: row.data,
            borderColor: row.color,
            backgroundColor: row.color,
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.2,
            fill: false,
            order: 1 + i,
        });
    });

    return { labels, datasets, empty: false };
}
