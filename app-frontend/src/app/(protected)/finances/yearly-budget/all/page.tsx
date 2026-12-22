'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Alert, Box, Card, CardContent, CardHeader, Typography,
    useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import {
    getYearlyBudgetTree,
    listYearlyBudgetHeaders,
} from '@/app/(protected)/finances/_api/yearly-budget-api';
import type { YearlyBudgetHeaderResponse } from '@/app/(protected)/finances/_types/yearly-budget-types';
import YearlyBudgetsTable, { YearRow } from './_components/YearlyBudgetsTable';
import YearlyBudgetsListMobile from './_components/YearlyBudgetsListMobile';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function YearlyBudgetAllPage() {
    const router = useRouter();
    const { activeTeamId } = useMeContext();
    const { categoryById } = useFinances();

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));


    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [headers, setHeaders] = useState<YearlyBudgetHeaderResponse[]>([]);
    const [byYearTotals, setByYearTotals] = useState<Record<number, { income: number; expense: number; net: number }>>({});

    const load = useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setError(null);

        try {
            const list = await listYearlyBudgetHeaders();
            setHeaders(list);

            const totalsEntries = await Promise.all(
                list.map(async (h) => {
                    const tree = await getYearlyBudgetTree(h.fiscalYear);

                    let income = 0;
                    let expense = 0;

                    for (const [catId, cat] of Object.entries(tree.categories ?? {})) {
                        const tx = categoryById[catId]?.categoryTransactionType ?? 'EXPENSE';
                        const sign = tx === 'INCOME' ? 1 : -1;

                        let catAbs = 0;
                        for (const sub of Object.values(cat.subcategories ?? {})) {
                            for (const e of Object.values(sub.entries ?? {})) {
                                catAbs += Number(e.amountPlanned) || 0;
                            }
                        }
                        if (sign > 0) income += catAbs; else expense += catAbs;
                    }
                    const net = income - expense;
                    return [h.fiscalYear, { income, expense, net }] as const;
                })
            );

            const map: Record<number, { income: number; expense: number; net: number }> = {};
            for (const [year, totals] of totalsEntries) map[year] = totals;
            setByYearTotals(map);
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to load yearly budgets"));
        } finally {
            setLoading(false);
        }
    }, [activeTeamId, categoryById]);

    useEffect(() => { void load(); }, [load]);

    const rows: YearRow[] = useMemo(() => {
        const sorted = [...headers].sort((a, b) => b.fiscalYear - a.fiscalYear);
        return sorted.map(h => {
            const t = byYearTotals[h.fiscalYear] ?? { income: 0, expense: 0, net: 0 };
            return { year: h.fiscalYear, ...t };
        });
    }, [headers, byYearTotals]);

    if (!activeTeamId) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    if (loading) {
        return <LoadingSpinner centered />;
    }

    if (error) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: "auto",
                p: 2
            }}>
            <Card variant="outlined">
                <CardHeader title={tr("Yearly Budgets")} />
                <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
                    {isMobile ? (
                        <YearlyBudgetsListMobile
                            rows={rows}
                            onOpenYear={(year) => router.push(`/finances/yearly-budget/${year}`)}
                        />
                    ) : (
                        // horizontal scroll on narrow viewports
                        (<Box data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                            <YearlyBudgetsTable
                                rows={rows}
                                onOpenYear={(year) => router.push(`/finances/yearly-budget/${year}`)}
                            />
                        </Box>)
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}
