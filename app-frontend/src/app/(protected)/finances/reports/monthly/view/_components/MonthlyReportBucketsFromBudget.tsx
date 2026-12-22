'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Chip,
    Divider,
    Grid,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useMeContext } from '@/contexts/me-context';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';

type Frequency = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF';

type Entry = {
    id: string;
    subcategoryId: string;
    username: string | null;
    expectedAnnualAmount: number;
    frequency: Frequency;
    notes: string | null;
};

type SubcatNode = {
    subcat: {
        id: string;
        categoryId: string;
        displayName: string;
    };
    entries: Entry[];
};

type CategoryNode = {
    category: {
        id: string;
        displayName: string;
        transactionType: 'INCOME' | 'EXPENSE';
        hexColor: string | null;
    };
    subcats: Record<string, SubcatNode>;
};

type TreeOfAvailableEntries = Record<string, CategoryNode>;

type ReportExpense = {
    monthNumber: number;
    monthName: string;
    category: string;
    subcategory: string;
    value: number;
};

type Props = {
    tree: TreeOfAvailableEntries;
    /** Full expenses array from the MonthlyReportDto */
    reportExpenses?: ReportExpense[];
    monthsCount?: number;
    moneyFormatter: Intl.NumberFormat;
    title?: string;
    maxRowsPerTable?: number; // default 50
};

const BUCKET_META: Record<Frequency, { title: string; helper?: string }> = {
    PER_YEAR: {
        get title() { return tr("Per Year"); },
        get helper() { return tr("Shows up yearly; evenly divided across months in the report logic"); },
    },
    ONGOING: {
        get title() { return tr("Ongoing (Monthly)"); },
        get helper() { return tr("Recurring baseline; treated as monthly in distribution"); },
    },
    ONE_OFF: {
        get title() { return tr("One-off"); },
        get helper() { return tr("One-time entries; placed in occurrence month by policy"); },
    },
};

type FlatItem = {
    id: string;
    frequency: Frequency;
    annual: number; // adjusted for monthsCount if PER_YEAR; actuals if ONGOING (expenses)
    monthly: number | null; // derived from adjusted annual when shown
    username: string | null;
    subcatName: string;
    categoryName: string;
    categoryHex: string;
    txType: 'INCOME' | 'EXPENSE';
};

export default function MonthlyReportBucketsFromBudget({
                                                           tree,
                                                           reportExpenses,
                                                           monthsCount,
                                                           moneyFormatter,
                                                           title = tr("Distribution buckets (from Budget)"),
                                                           maxRowsPerTable = 25,
                                                       }: Props) {
    const { userContextData } = useMeContext();
    const { colorForUser } = useTeamUserColors();
    const euro = (amount: number) => `€${moneyFormatter.format(amount)}`;

    const resolveUsername = React.useMemo(() => {
        const map = new Map<string, string>();
        for (const member of userContextData?.currentTeam?.teamMembers ?? []) {
            if (member?.username) map.set(member.username, member.displayName ?? member.username);
        }
        return (u: string | null) => (u ? map.get(u) ?? u : '—');
    }, [userContextData]);

    // Build actuals map from report for (Category + Subcategory) -> total over the selected range
    const actualsByCatSub = React.useMemo(() => {
        const map = new Map<string, number>();
        (reportExpenses ?? []).forEach((e) => {
            const key = `${e.category}::${e.subcategory}`;
            map.set(key, (map.get(key) ?? 0) + Number(e.value ?? 0));
        });
        return map;
    }, [reportExpenses]);

    // Flatten to items with context
    const flat = React.useMemo<FlatItem[]>(() => {
        const out: FlatItem[] = [];
        const monthsInRange = Number.isFinite(monthsCount as any) ? Number(monthsCount) : 12;
        const factor = (monthsInRange || 12) / 12; // prorate PER_YEAR by range
        const monthsSafe = Math.max(1, monthsInRange || 12);

        Object.values(tree).forEach((catNode) => {
            const { category } = catNode;
            Object.values(catNode.subcats).forEach((sc) => {
                const subcatName = sc.subcat.displayName;
                const subBudgetTotal = sc.entries.reduce(
                    (sum, entry) => sum + Number(entry.expectedAnnualAmount ?? 0),
                    0
                );

                sc.entries.forEach((e) => {
                    const annualRaw = Number(e.expectedAnnualAmount ?? 0);

                    // Default: budget numbers
                    let annualAdjusted = annualRaw;
                    let monthly: number | null = null;

                    if (e.frequency === 'PER_YEAR') {
                        annualAdjusted = annualRaw * factor;
                        monthly = null; // not shown for PER_YEAR
                    } else if (e.frequency === 'ONGOING') {
                        // Report aggregates by subcategory; split actuals across assignees by budget share.
                        if (category.transactionType === 'EXPENSE') {
                            const key = `${category.displayName}::${subcatName}`;
                            const actualAnnual = actualsByCatSub.get(key);
                            if (typeof actualAnnual === 'number' && actualAnnual > 0) {
                                if (subBudgetTotal > 0) {
                                    annualAdjusted = actualAnnual * (annualRaw / subBudgetTotal);
                                } else {
                                    annualAdjusted = actualAnnual / Math.max(1, sc.entries.length);
                                }
                            }
                        }
                        // Monthly shown in the table should reflect the value used for annualAdjusted
                        monthly = annualAdjusted / monthsSafe;
                    } else {
                        // ONE_OFF – keep budget numbers as-is
                        annualAdjusted = annualRaw;
                        monthly = null;
                    }

                    out.push({
                        id: e.id,
                        frequency: e.frequency,
                        annual: annualAdjusted,
                        monthly,
                        username: e.username,
                        subcatName,
                        categoryName: category.displayName,
                        categoryHex: category.hexColor ?? '#e0e0e0',
                        txType: category.transactionType,
                    });
                });
            });
        });
        return out;
    }, [tree, monthsCount, actualsByCatSub]);

    // Group by bucket -> (income/expense) and compute totals
    const grouped = React.useMemo(() => {
        const buckets: Record<
            Frequency,
            {
                INCOME: FlatItem[];
                EXPENSE: FlatItem[];
                incomeTotal: number;
                expenseTotal: number;
                net: number; // income - expense
            }
        > = {
            PER_YEAR: { INCOME: [], EXPENSE: [], incomeTotal: 0, expenseTotal: 0, net: 0 },
            ONGOING: { INCOME: [], EXPENSE: [], incomeTotal: 0, expenseTotal: 0, net: 0 },
            ONE_OFF: { INCOME: [], EXPENSE: [], incomeTotal: 0, expenseTotal: 0, net: 0 },
        };

        flat.forEach((it) => {
            if (it.txType === 'INCOME') {
                buckets[it.frequency].INCOME.push(it);
                buckets[it.frequency].incomeTotal += it.annual;
            } else {
                buckets[it.frequency].EXPENSE.push(it);
                buckets[it.frequency].expenseTotal += it.annual;
            }
        });

        (Object.keys(buckets) as Frequency[]).forEach((b) => {
            buckets[b].INCOME.sort((a, c) => c.annual - a.annual);
            buckets[b].EXPENSE.sort((a, c) => c.annual - a.annual);
            buckets[b].net = buckets[b].incomeTotal - buckets[b].expenseTotal;
        });

        return buckets;
    }, [flat]);

    const grandIncome =
        grouped.PER_YEAR.incomeTotal + grouped.ONGOING.incomeTotal + grouped.ONE_OFF.incomeTotal;
    const grandExpense =
        grouped.PER_YEAR.expenseTotal + grouped.ONGOING.expenseTotal + grouped.ONE_OFF.expenseTotal;
    const grandNet = grandIncome - grandExpense;

    // Fixed column widths -> align across all tables, regardless of bucket
    const COLS = {
        swatch: 64, // px (room for two swatches)
        category: 200,
        subcategory: 260,
        user: 180,
        monthly: 120,
        periodTotal: 140,
    } as const;

    const SectionTable: React.FC<{
        title: 'Income' | 'Expenses';
        items: FlatItem[];
        frequency: Frequency;
    }> = ({ title, items, frequency }) => {
        const showMonthly = frequency === 'ONGOING'; // affects the value shown, not the layout
        const rows = items.slice(0, maxRowsPerTable);
        const hidden = Math.max(0, items.length - rows.length);
        const subtotal = items.reduce((s, it) => s + it.annual, 0);

        const monthsDisplay =
            (Number.isFinite(monthsCount as any) ? (monthsCount as number) : 12) || 12;

        const tint =
            title === "Income" ? 'rgba(22, 163, 74, 0.06)' : 'rgba(239, 68, 68, 0.06)';

        return (
            <Stack spacing={1.25} sx={{ width: '100%' }}>
                <Stack direction="row" spacing={1} sx={{
                    alignItems: "baseline"
                }}>
                    <Typography variant="subtitle2" component="div" sx={{ opacity: 0.9 }}>
                        {tr(title)}
                    </Typography>
                    <Chip
                        size="small"
                        label={tr("{0} entr{1}", [items.length, items.length === 1 ? 'y' : 'ies'])}
                        variant="outlined"
                    />
                    <Typography variant="caption" component="div" sx={{ opacity: 0.75 }}>

                        {tr("Total:")} <b>{euro(subtotal)}</b>
                    </Typography>
                </Stack>
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{ borderRadius: 2, width: '100%', backgroundColor: tint }}
                >
                    <Table size="small" aria-label={tr("{0} table", [title])} sx={{ width: '100%' }}>
                        <colgroup>
                            <col style={{ width: COLS.swatch }} />
                            <col style={{ width: COLS.category }} />
                            <col style={{ width: COLS.subcategory }} />
                            <col style={{ width: COLS.user }} />
                            <col style={{ width: COLS.monthly }} />
                            <col style={{ width: COLS.periodTotal }} />
                        </colgroup>
                        <TableHead>
                            <TableRow>
                                <TableCell align="center"> </TableCell>
                                <TableCell>{tr("Category")}</TableCell>
                                <TableCell>{tr("Subcategory")}</TableCell>
                                <TableCell>{tr("User")}</TableCell>
                                {/* Always render Monthly column to keep columns aligned */}
                                <TableCell align="right">{tr("Monthly")}</TableCell>
                                <TableCell align="right">
                                    {tr(monthsDisplay === 1 ? "{0} month" : "{0} months", [monthsDisplay])}
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((it) => (
                                <TableRow key={it.id} hover>
                                    <TableCell align="center">
                                        {/* Category square + entry/user circle */}
                                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                                            <Box
                                                title={tr("Category")}
                                                sx={{
                                                    width: 12,
                                                    height: 12,
                                                    borderRadius: '3px',
                                                    bgcolor: it.categoryHex ?? '#e0e0e0',
                                                    border: '1px solid rgba(0,0,0,0.08)',
                                                }}
                                            />
                                            <Box
                                                title={tr("Entry / User")}
                                                sx={{
                                                    width: 10,
                                                    height: 10,
                                                    borderRadius: '50%',
                                                    bgcolor: colorForUser(it.username ?? null) ?? '#bdbdbd',
                                                    border: '1px solid rgba(0,0,0,0.08)',
                                                }}
                                            />
                                        </Box>
                                    </TableCell>
                                    <TableCell>{it.categoryName}</TableCell>
                                    <TableCell>{it.subcatName}</TableCell>
                                    <TableCell>{resolveUsername(it.username)}</TableCell>
                                    {/* Always render; use dash for non-ONGOING buckets to keep column widths identical */}
                                    <TableCell align="right">{showMonthly ? euro(it.monthly ?? 0) : '—'}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                                        {euro(it.annual)}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {hidden > 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        +{hidden}  {tr("more…")}
                                    </TableCell>
                                </TableRow>
                            )}
                            {rows.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <Typography variant="body2" component="div" sx={{ opacity: 0.7 }}>

                                            {tr("No entries")}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Stack>
        );
    };

    const BucketColumn: React.FC<{ bucket: Frequency }> = ({ bucket }) => {
        const meta = BUCKET_META[bucket];
        const data = grouped[bucket];
        return (
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 3, width: '100%' }}>
                <Stack spacing={1.25}>
                    <Typography variant="body1" component="div">
                        {meta.title}
                    </Typography>

                    <Stack
                        direction="row"
                        spacing={2}
                        sx={{
                            alignItems: "baseline",
                            flexWrap: "wrap"
                        }}>
                        <Typography variant="subtitle2">{tr("Net:")}</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700 }}>
                            {euro(data.net)}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.75 }}>

                            {tr("(Income")} {euro(data.incomeTotal)}  {tr("− Expenses")} {euro(data.expenseTotal)})
                        </Typography>
                    </Stack>

                    <Divider />

                    <SectionTable title="Income" items={data.INCOME} frequency={bucket} />

                    <Divider />

                    <SectionTable title="Expenses" items={data.EXPENSE} frequency={bucket} />

                    {meta.helper && (
                        <Typography variant="caption" component="div" sx={{ opacity: 0.7 }}>
                            {meta.helper}
                        </Typography>
                    )}
                </Stack>
            </Paper>
        );
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Typography variant="body1" component="div" sx={{ mb: 1, fontWeight: 700 }}>
                {tr(title)}
            </Typography>

            <Typography variant="body2" component="div" sx={{ mb: 2, opacity: 0.9 }}>

                {tr("Net planned (year):")} <b>{euro(grandNet)}</b>  {tr("· Income:")} {euro(grandIncome)}  {tr("· Expenses:")}{' '}
                {euro(grandExpense)}
                {typeof monthsCount === 'number' && (
                    <>  {tr("· Period:")} {tr(monthsCount === 1 ? "{0} month" : "{0} months", [monthsCount])}</>
                )}
            </Typography>

            <Grid container spacing={1.5} sx={{ width: '100%' }}>
                <Grid size={{ xs: 12, md: 4 }} sx={{ width: '100%' }}>
                    <BucketColumn bucket="PER_YEAR" />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }} sx={{ width: '100%' }}>
                    <BucketColumn bucket="ONGOING" />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }} sx={{ width: '100%' }}>
                    <BucketColumn bucket="ONE_OFF" />
                </Grid>
            </Grid>
        </Box>
    );
}
