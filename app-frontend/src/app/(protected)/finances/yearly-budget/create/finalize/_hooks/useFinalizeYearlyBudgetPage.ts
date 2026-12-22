'use client';

import { translate as tr } from '@/i18n/translate';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { createYearlyBudget, yearlyBudgetExists } from '@/app/(protected)/finances/_api/yearly-budget-api';
import type {
    EditableEntry,
    GroupedCategory,
    SelectionStorageNew,
    SelectionStorageOld,
    Tx,
} from '../_types/finalize-types';
import { clampMoney, round2, shortId } from '../_utils/finalizeHelpers';

function parseSelection(raw: string): {
    year: number | null;
    editable: EditableEntry[];
    fallback: Record<string, { categoryName: string; transactionType: Tx | null }>;
} {
    const parsedAny = JSON.parse(raw) as SelectionStorageNew | SelectionStorageOld;
    const fallback: Record<string, { categoryName: string; transactionType: Tx | null }> = {};

    if ('categoryLines' in parsedAny && parsedAny.categoryLines) {
        for (const line of parsedAny.categoryLines) {
            fallback[line.categoryId] = {
                categoryName: line.categoryName,
                transactionType: (line.transactionType ?? 'EXPENSE') as Tx,
            };
        }
    }

    const first = parsedAny.included?.[0];
    if (first && 'entryId' in first) {
        const parsed = parsedAny as SelectionStorageNew;
        return {
            year: parsed.year,
            editable: parsed.included.map((i) => ({
                entryId: i.entryId,
                categoryId: i.categoryId,
                subcategoryId: i.subcategoryId,
                amount: clampMoney(String(i.absoluteAnnualAmount ?? i.signedAnnualAmount ?? 0)),
            })),
            fallback,
        };
    }

    const parsed = parsedAny as SelectionStorageOld;
    return {
        year: parsed.year,
        editable: parsed.included.map((i) => ({
            entryId: i.prototypeBudgetEntryId,
            categoryId: i.categoryId,
            subcategoryId: i.subcategoryId,
            amount: clampMoney(String(i.amount ?? 0)),
        })),
        fallback,
    };
}

export default function useFinalizeYearlyBudgetPage() {
    const router = useRouter();
    const { activeTeamId, userContextData } = useMeContext();
    const { categoryById, subcategoryById, entryById } = useFinances();

    const memberByUsername = useMemo(() => {
        const m: Record<string, { displayName: string; color?: string | null }> = {};
        for (const tm of userContextData?.currentTeam?.teamMembers ?? []) {
            if (!tm.username) continue;
            m[tm.username] = {
                displayName: tm.displayName || tm.username,
                color: tm.primaryColorHex || undefined,
            };
        }
        return m;
    }, [userContextData?.currentTeam?.teamMembers]);

    const [loading, setLoading] = useState(true);
    const [year, setYear] = useState<number | null>(null);
    const [entriesEditable, setEntriesEditable] = useState<EditableEntry[]>([]);
    const [submitBusy, setSubmitBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [checkingExisting, setCheckingExisting] = useState(false);
    const [existingBudgetUrl, setExistingBudgetUrl] = useState<string | null>(null);
    const [categoryFallback, setCategoryFallback] = useState<
        Record<string, { categoryName: string; transactionType: Tx | null }>
    >({});

    useEffect(() => {
        try {
            const raw = sessionStorage.getItem('yearly-budget-selection');
            if (!raw) {
                setError(tr("No selection found. Please pick entries first."));
                setLoading(false);
                return;
            }
            const { year: yearVal, editable, fallback } = parseSelection(raw);
            setYear(yearVal);
            setEntriesEditable(editable);
            setCategoryFallback(fallback);
            setLoading(false);
        } catch {
            setError(tr("Failed to read your previous selection."));
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!activeTeamId || !year) return;
        let cancelled = false;
        (async () => {
            try {
                setCheckingExisting(true);
                const exists = await yearlyBudgetExists(year);
                if (cancelled) return;
                setExistingBudgetUrl(exists ? `/finances/yearly-budget/${year}` : null);
            } catch {
                if (!cancelled) setExistingBudgetUrl(null);
            } finally {
                if (!cancelled) setCheckingExisting(false);
            }
        })();
        return () => { cancelled = true; };
    }, [activeTeamId, year]);

    const grouped = useMemo(() => {
        const out: Record<string, GroupedCategory> = {};
        for (const e of entriesEditable) {
            const cat = categoryById[e.categoryId];
            const sub = subcategoryById[e.subcategoryId];
            const catName =
                cat?.categoryDisplayName ??
                categoryFallback[e.categoryId]?.categoryName ??
                tr("Category {0}", [shortId(e.categoryId)]);
            const tx: Tx | null =
                (cat?.categoryTransactionType as Tx | undefined) ??
                categoryFallback[e.categoryId]?.transactionType ??
                'EXPENSE';
            const catColor = cat?.categoryHexColor ?? cat?.effectiveHexColor ?? null;
            const subName = sub?.subcategoryDisplayName ?? tr("Subcategory {0}", [shortId(e.subcategoryId)]);

            const catBucket = out[e.categoryId] ?? (out[e.categoryId] = {
                categoryName: catName,
                transactionType: tx,
                hexColor: catColor,
                subcats: {},
            });
            const subBucket = catBucket.subcats[e.subcategoryId] ?? (catBucket.subcats[e.subcategoryId] = {
                subName,
                items: [],
            });
            subBucket.items.push(e);
        }
        return out;
    }, [entriesEditable, categoryById, subcategoryById, categoryFallback]);

    const totals = useMemo(() => {
        const subTotals: Record<string, number> = {};
        const catTotals: Record<string, number> = {};
        let income = 0;
        let expense = 0;

        for (const [catId, catBucket] of Object.entries(grouped)) {
            const sign = catBucket.transactionType === 'INCOME' ? 1 : -1;
            for (const [subId, subBucket] of Object.entries(catBucket.subcats)) {
                let subAbs = 0;
                for (const item of subBucket.items) {
                    subAbs += Number.isFinite(item.amount) ? item.amount : 0;
                }
                const subSigned = sign * subAbs;
                subTotals[subId] = subSigned;
                catTotals[catId] = (catTotals[catId] || 0) + subSigned;
                if (sign > 0) income += subAbs;
                else expense += subAbs;
            }
        }
        return { subTotals, catTotals, income, expense, net: income - expense };
    }, [grouped]);

    const sortedCats = useMemo(
        () => Object.entries(grouped).sort(([, a], [, b]) =>
            new Intl.Collator(undefined).compare(a.categoryName, b.categoryName)
        ),
        [grouped]
    );

    const onChangeAmount = (entryId: string, input: string) => {
        const value = clampMoney(input);
        setEntriesEditable((prev) => prev.map((e) => (e.entryId === entryId ? { ...e, amount: value } : e)));
    };

    const onBack = () => router.push('/finances/yearly-budget/create');

    const onReset = () => {
        const raw = sessionStorage.getItem('yearly-budget-selection');
        if (!raw) return;
        try {
            const { editable } = parseSelection(raw);
            setEntriesEditable(editable);
        } catch {
            // ignore
        }
    };

    const onSubmit = async () => {
        if (!activeTeamId || !year) return;
        setSubmitBusy(true);
        setError(null);
        try {
            await createYearlyBudget({
                year,
                entries: entriesEditable.map((entry) => ({
                    prototypeBudgetEntryId: entry.entryId,
                    amount: round2(entry.amount),
                })),
            });
            sessionStorage.removeItem('yearly-budget-selection');
            router.push(`/finances/yearly-budget/${year}`);
        } catch (e: unknown) {
            const err = e as { api?: { code?: string }; message?: string };
            if (err?.api?.code === 'yearly_budget_already_exists') {
                setExistingBudgetUrl(`/finances/yearly-budget/${year}`);
                setError(tr("A yearly budget for this year already exists."));
                return;
            }
            setError(err?.message ?? tr("Failed to submit yearly budget"));
        } finally {
            setSubmitBusy(false);
        }
    };

    return {
        activeTeamId,
        loading,
        year,
        error,
        checkingExisting,
        existingBudgetUrl,
        entriesEditable,
        submitBusy,
        grouped,
        sortedCats,
        totals,
        entryById,
        memberByUsername,
        onChangeAmount,
        onBack,
        onReset,
        onSubmit,
        openExisting: (url: string) => router.push(url),
    };
}
