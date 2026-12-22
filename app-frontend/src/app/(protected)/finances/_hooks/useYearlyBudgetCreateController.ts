'use client';

import * as React from 'react';
import { useMemo, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from './useFinances';
import useFinancesUi from './useFinancesUi';

type Freq = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null | undefined;

export function useYearlyBudgetCreateController() {
    const router = useRouter();
    const { activeTeamId, userContextData } = useMeContext();
    const { money } = useFinancesUi();

    const {
        categories,
        subcategories,
        entries,
        categoryById,
        subcategoryById,
        loadingContext,
        error,
        refreshContext,
    } = useFinances();

    // Year
    const thisYear = new Date().getFullYear();
    const [year, setYear] = useState<number>(thisYear);
    const years = useMemo(() => {
        const list: number[] = [];
        for (let y = thisYear - 1; y <= thisYear + 3; y++) list.push(y);
        return list;
    }, [thisYear]);

    // Build grouped
    const grouped = useMemo(() => {
        const res: Record<
            string,
            {
                category: (typeof categories)[number];
                rows: Array<{ entry: (typeof entries)[number]; sub?: (typeof subcategories)[number] }>;
            }
        > = {};

        for (const e of entries) {
            const sub = subcategoryById[e.subcategoryId];
            const cat = categoryById[e.categoryId] || (sub ? categoryById[sub.categoryId] : undefined);
            if (!cat) continue;
            (res[cat.categoryId] ??= { category: cat, rows: [] }).rows.push({ entry: e, sub });
        }

        const collator = new Intl.Collator(undefined);
        for (const g of Object.values(res)) {
            g.rows.sort((a, b) => {
                const as = a.sub?.subcategoryDisplayName ?? '';
                const bs = b.sub?.subcategoryDisplayName ?? '';
                const sc = collator.compare(as, bs);
                if (sc !== 0) return sc;
                return collator.compare(a.entry.entryDisplayName ?? '', b.entry.entryDisplayName ?? '');
            });
        }
        return res;
    }, [categories, subcategories, entries, categoryById, subcategoryById]);

    const flat = useMemo(
        () =>
            Object.values(grouped).flatMap(({ category, rows }) =>
                rows.map(({ entry, sub }) => ({ entry, sub, cat: category })),
            ),
        [grouped],
    );

    // Selection state
    const [selected, setSelected] = useState<Record<string, boolean>>({});
    useEffect(() => {
        const next: Record<string, boolean> = {};
        for (const { entry } of flat) {
            next[entry.entryId] = (entry.frequency ?? 'ONGOING') !== 'ONE_OFF';
        }
        setSelected(next);
    }, [flat]);

    const toggleSelected = useCallback((entryId: string) => {
        setSelected(prev => ({ ...prev, [entryId]: !prev[entryId] }));
    }, []);

    const resetChoices = useCallback(() => {
        setSelected(() => {
            const next: Record<string, boolean> = {};
            for (const { entry } of flat) {
                next[entry.entryId] = (entry.frequency ?? 'ONGOING') !== 'ONE_OFF';
            }
            return next;
        });
    }, [flat]);

    // Display names
    const displayNameByUsername = useMemo(() => {
        const map: Record<string, string> = {};
        const members = userContextData?.currentTeam?.teamMembers ?? [];
        for (const m of members) if (m.username) map[m.username] = m.displayName || m.username;
        return map;
    }, [userContextData?.currentTeam?.teamMembers]);

    // Sums
    const sums = useMemo(() => {
        const byCat: Record<string, number> = {};
        let grand = 0;
        for (const { entry, cat } of flat) {
            if (!selected[entry.entryId]) continue;
            const signed = Number(entry.expectedSignedAnnualAmount ?? 0);
            byCat[cat.categoryId] = (byCat[cat.categoryId] || 0) + signed;
            grand += signed;
        }
        return { byCat, grand };
    }, [flat, selected]);

    // Initial fetch
    useEffect(() => {
        if (!activeTeamId) return;
        void refreshContext();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeamId]);

    // Sorted category groups (plus precomputed cat sum)
    const categoryGroups = useMemo(() => {
        const collator = new Intl.Collator(undefined);
        return Object.values(grouped)
            .map(g => ({
                category: g.category,
                rows: g.rows,
                signedTotal: sums.byCat[g.category.categoryId] || 0,
            }))
            .sort((a, b) =>
                collator.compare(a.category.categoryDisplayName ?? '', b.category.categoryDisplayName ?? ''),
            );
    }, [grouped, sums]);

    const anySelected = useMemo(
        () => flat.some(({ entry }) => !!selected[entry.entryId]),
        [flat, selected],
    );

    const goOpenCategory = (categoryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/categories/category?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const handleNext = () => {
        const included = flat
            .filter(({ entry }) => !!selected[entry.entryId])
            .map(({ entry, cat, sub }) => ({
                entryId: entry.entryId,
                categoryId: cat.categoryId,
                subcategoryId: sub?.subcategoryId ?? entry.subcategoryId,
                signedAnnualAmount: Number(entry.expectedSignedAnnualAmount ?? 0),
                absoluteAnnualAmount: Number(entry.expectedAbsoluteAnnualAmount ?? 0),
                currencyCode: entry.currencyCode,
                frequency: entry.frequency as Freq,
            }));

        const categoryLines = categoryGroups.map(({ category, signedTotal }) => ({
            categoryId: category.categoryId,
            categoryName: category.categoryDisplayName,
            transactionType: category.categoryTransactionType,
            signedTotal,
        }));

        sessionStorage.setItem(
            'yearly-budget-selection',
            JSON.stringify({ year, included, categoryLines, grandTotal: sums.grand }),
        );
        router.push('/finances/yearly-budget/create/finalize');
    };

    return {
        // ids / state
        activeTeamId,
        year,
        setYear,
        years,

        // data to render
        categoryGroups, // [{ category, rows, signedTotal }]
        displayNameByUsername,
        money,

        // status
        loadingContext,
        error,

        // actions
        refreshContext,
        anySelected,
        selected,
        toggleSelected,
        resetChoices,
        handleNext,
    };
}
