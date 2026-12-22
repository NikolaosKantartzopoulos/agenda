'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from './useFinances';
import useFinancesUi from './useFinancesUi';
import useFinancesError from './useFinancesError';

type Frequency = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null;

export type MappedRow = {
    id: string;
    who: string;
    subName: string;
    subColor: string;
    userColor: string;
    annualSigned: number;
    monthlySigned: number;
    currencyCode: string;
    frequency?: Frequency;
};

export type CategoryGroup = {
    category: {
        categoryId: string;
        categoryDisplayName: string;
        categoryTransactionType: 'INCOME' | 'EXPENSE' | null;
        categoryTransactionTypeDisplayName: string | null;
        effectiveHexColor: string | null;
    };
    rows: MappedRow[];
    signedTotal: number;
};

export function useBudgetEntriesController() {
    const router = useRouter();
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useFinancesError();
    const { money } = useFinancesUi();

    const {
        categories,
        subcategories,
        entries,
        loadingContext,
        error,
        deleteBudgetEntry,
        refreshContext,
    } = useFinances();

    // Local delete dialog state
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [toDeleteId, setToDeleteId] = useState<string | null>(null);

    const askDelete = (entryId: string) => {
        clearError();
        setToDeleteId(entryId);
        setConfirmOpen(true);
    };

    const handleDelete = useCallback(async () => {
        if (!toDeleteId) return;
        setDeleting(true);
        setDeletingId(toDeleteId);
        try {
            await deleteBudgetEntry(toDeleteId);
            setConfirmOpen(false);
            setToDeleteId(null);
        } catch (err: any) {
            handleError(err);
        } finally {
            setDeleting(false);
            setDeletingId(null);
        }
    }, [toDeleteId, deleteBudgetEntry, handleError]);

    const closeConfirm = () => {
        if (!deleting) {
            setConfirmOpen(false);
            clearError();
        }
    };

    // Routing helpers
    const goCreate = () => router.push('/finances/budget-entries/create');
    const goEditEntry = (entryId: string) =>
        router.push(`/finances/budget-entries/update?teamId=${activeTeamId}&budgetEntryId=${entryId}`);
    const goOpenCategory = (categoryId: string) =>
        router.push(`/finances/categories/category?teamId=${activeTeamId}&categoryId=${categoryId}`);

    // Lookups
    const catById = useMemo(() => {
        const m: Record<string, (typeof categories)[number]> = {};
        for (const c of categories) m[c.categoryId] = c;
        return m;
    }, [categories]);

    const subById = useMemo(() => {
        const m: Record<string, (typeof subcategories)[number]> = {};
        for (const s of subcategories) m[s.subcategoryId] = s;
        return m;
    }, [subcategories]);

    const collator = useMemo(() => new Intl.Collator(undefined), []);

    // Group + map rows
    const categoryGroups: CategoryGroup[] = useMemo(() => {
        type Row = { entry: (typeof entries)[number]; sub?: (typeof subcategories)[number] };
        const grouped: Record<string, { category: (typeof categories)[number]; rows: Row[] }> = {};

        for (const e of entries) {
            const sub = subById[e.subcategoryId];
            const cat = sub ? catById[sub.categoryId] : catById[e.categoryId];
            if (!cat) continue;
            (grouped[cat.categoryId] ??= { category: cat, rows: [] }).rows.push({ entry: e, sub });
        }

        // Sort inside groups
        for (const g of Object.values(grouped)) {
            g.rows.sort((a, b) => {
                const aSub = a.sub?.subcategoryDisplayName ?? '';
                const bSub = b.sub?.subcategoryDisplayName ?? '';
                const sc = collator.compare(aSub, bSub);
                if (sc !== 0) return sc;
                return collator.compare(a.entry.entryDisplayName ?? '', b.entry.entryDisplayName ?? '');
            });
        }

        // Map to UI shape + sort groups
        return Object.values(grouped)
            .map(({ category, rows }) => {
                const mappedRows: MappedRow[] = rows.map(({ entry, sub }) => ({
                    id: entry.entryId,
                    who: entry.entryDisplayName ?? tr("Common"),
                    subName: sub?.subcategoryDisplayName ?? '—',
                    subColor: sub?.subcategoryEffectiveHexColor ?? category.effectiveHexColor ?? '#999',
                    userColor: entry.budgetEntryEffectiveHexColor ?? '#777',
                    annualSigned: Number(entry.expectedSignedAnnualAmount ?? 0),
                    monthlySigned: Number(entry.expectedSignedMonthlyAmount ?? 0),
                    currencyCode: entry.currencyCode,
                    frequency: entry.frequency as any,
                }));

                const signedTotal = mappedRows.reduce((sum, r) => sum + r.annualSigned, 0);

                return {
                    category: {
                        categoryId: category.categoryId,
                        categoryDisplayName: category.categoryDisplayName,
                        categoryTransactionType: category.categoryTransactionType,
                        categoryTransactionTypeDisplayName: category.categoryTransactionTypeDisplayName,
                        effectiveHexColor: category.effectiveHexColor,
                    },
                    rows: mappedRows,
                    signedTotal,
                };
            })
            .sort((a, b) =>
                collator.compare(a.category.categoryDisplayName ?? '', b.category.categoryDisplayName ?? '')
            );
    }, [entries, subById, catById, collator]);

    return {
        // data
        activeTeamId,
        categoryGroups,
        money,

        // status
        loadingContext,
        error,

        // refresh
        refreshContext,

        // delete dialog + actions
        confirmOpen,
        deleting,
        deletingId,
        askDelete,
        handleDelete,
        closeConfirm,

        // ui error
        uiError,
        clearError,

        // routing
        goCreate,
        goEditEntry,
        goOpenCategory,
    };
}
