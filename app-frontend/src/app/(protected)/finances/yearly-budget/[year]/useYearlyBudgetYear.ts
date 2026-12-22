'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import {
    addYearlyBudgetLines,
    deleteYearlyBudget as apiDeleteYearlyBudget,
    deleteYearlyBudgetLine,
    getYearlyBudgetHeader,
    getYearlyBudgetTree,
    listYearlyBudgetLines,
    patchYearlyBudgetLine,
} from '@/app/(protected)/finances/_api/yearly-budget-api';
import type {
    YearBudgetView,
    YearlyBudgetHeaderResponse,
} from '@/app/(protected)/finances/_types/yearly-budget-types';
import {
    buildYearlyBudgetFillPlan,
    applyYearlyBudgetFill,
    runYearlyBudgetFill,
} from './_utils/yearly-budget-fill';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

const CARD_SORTS = ['AZ', 'AMOUNT'] as const;

export type { YearBudgetView, YearlyBudgetHeaderResponse };
export type CardSort = 'AZ' | 'AMOUNT';

export function useYearlyBudgetYear(year: number | undefined) {
    const { activeTeamId } = useMeContext();
    const { categories, subcategories, entries, loadingContext, categoryById, subcategoryById, entryById } =
        useFinances();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tree, setTree] = useState<YearBudgetView | null>(null);
    const [cardSort, setCardSort] = useStoredEnumPreference<CardSort>(
        PREF_KEYS.financesYearlyBudgetCardSort,
        'AZ',
        CARD_SORTS,
    );

    // Edit modal
    const [header, setHeader] = useState<YearlyBudgetHeaderResponse | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalBusy, setModalBusy] = useState(false);
    const [modalErr, setModalErr] = useState<string | null>(null);
    const [currentEntry, setCurrentEntry] = useState<{
        budgetEntryId: string;
        name: string;
        lineId: string;
    } | null>(null);
    const [currentAmount, setCurrentAmount] = useState<string>('');

    // Add modal
    const [addOpen, setAddOpen] = useState(false);
    const [addBusy, setAddBusy] = useState(false);
    const [addErr, setAddErr] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    // Delete header modal
    const [delOpen, setDelOpen] = useState(false);
    const [delBusy, setDelBusy] = useState(false);
    const [delErr, setDelErr] = useState<string | null>(null);

    const [fillOpen, setFillOpen] = useState(false);
    const [fillBusy, setFillBusy] = useState(false);
    const [fillError, setFillError] = useState<string | null>(null);
    const [fillResult, setFillResult] = useState<string | null>(null);
    const [fillProgress, setFillProgress] = useState(0);
    const [fillTotal, setFillTotal] = useState(0);
    const fillInFlight = useRef(false);
    const fillPlan = useMemo(() => buildYearlyBudgetFillPlan(tree, entryById), [tree, entryById]);

    const didAutoScrollRef = useRef(false);

    const load = useCallback(async () => {
        if (!activeTeamId || !year || Number.isNaN(year)) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getYearlyBudgetTree(year);
            setTree(data);
        } catch (e: any) {
            setError(e?.message ?? tr('Failed to load yearly budget'));
        } finally {
            setLoading(false);
        }
    }, [activeTeamId, year]);

    useEffect(() => {
        void load();
    }, [load]);

    // compute signed totals using category transaction type from context
    const computed = useMemo(() => {
        if (!tree) return null;

        const catList = Object.values(tree.categories ?? {});
        const categoriesComputed = catList
            .map((cat) => {
                const ctxCat = categoryById?.[cat.id];
                const tx = (ctxCat?.categoryTransactionType ?? 'EXPENSE') as 'INCOME' | 'EXPENSE';
                const sign = tx === 'INCOME' ? 1 : -1;

                let catAbs = 0;
                const subList = Object.values(cat.subcategories ?? {})
                    .map((sub) => {
                        let subAbs = 0;
                        const entriesArr = Object.values(sub.entries ?? {});
                        for (const e of entriesArr) subAbs += Number(e.amountPlanned) || 0;
                        return {
                            id: sub.id,
                            name: sub.name,
                            abs: subAbs,
                            signed: sign * subAbs,
                            entries: entriesArr.sort((a, b) => {
                                const la = entryById[a.id]?.entryDisplayName ?? a.name;
                                const lb = entryById[b.id]?.entryDisplayName ?? b.name;
                                return la.localeCompare(lb);
                            }),
                        };
                    })
                    .sort((a, b) => a.name.localeCompare(b.name));

                for (const s of subList) catAbs += s.abs;

                return {
                    id: cat.id,
                    name: cat.name,
                    tx,
                    abs: catAbs,
                    signed: sign * catAbs,
                    subList,
                };
            })
            .sort((a, b) => a.name.localeCompare(b.name));

        const income = categoriesComputed.filter((c) => c.tx === 'INCOME').reduce((s, c) => s + c.abs, 0);
        const expense = categoriesComputed.filter((c) => c.tx === 'EXPENSE').reduce((s, c) => s + c.abs, 0);
        const net = income - expense;

        return { categories: categoriesComputed, income, expense, net };
    }, [tree, categoryById, entryById]);

    // auto-scroll to ?category=... (read from window — avoid useSearchParams remount loops)
    useEffect(() => {
        if (didAutoScrollRef.current) return;
        if (loading) return;
        if (!computed?.categories?.length) return;

        const catParam = new URLSearchParams(window.location.search).get('category');
        if (!catParam) return;

        const targetId = `yearly-budget-cat-${catParam}`;
        requestAnimationFrame(() => {
            const el = document.getElementById(targetId);
            if (!el) return;
            const FIXED_HEADER_OFFSET = 64;
            const rect = el.getBoundingClientRect();
            const absoluteY = rect.top + window.scrollY - FIXED_HEADER_OFFSET;

            window.scrollTo({ top: absoluteY, behavior: 'smooth' });
            (el as HTMLElement).setAttribute('tabindex', '-1');
            (el as HTMLElement).focus({ preventScroll: true });
            didAutoScrollRef.current = true;
        });
    }, [loading, computed]);

    const fetchHeaderIdIfNeeded = useCallback(async (): Promise<string> => {
        if (tree?.yearlyBudgetId) return tree.yearlyBudgetId;
        if (header?.id) return header.id;

        if (!activeTeamId || !year) throw new Error(tr('Missing team/year'));
        const hdr = await getYearlyBudgetHeader(year);
        setHeader(hdr);
        return hdr.id;
    }, [activeTeamId, year, tree?.yearlyBudgetId, header?.id]);

    const fillFromBudgetEntries = async () => {
        if (fillInFlight.current || !activeTeamId || !fillPlan.updates.length) return;
        fillInFlight.current = true;
        setFillBusy(true);
        setFillError(null);
        setFillResult(null);
        setFillProgress(0);
        const updates = fillPlan.updates;
        setFillTotal(updates.length);
        try {
            const headerId = await fetchHeaderIdIfNeeded();
            const { saved, failed } = await runYearlyBudgetFill(
                updates,
                (update) => patchYearlyBudgetLine(headerId, update.lineId, update.amount),
                setFillProgress,
            );
            setTree((previous) => (previous ? applyYearlyBudgetFill(previous, saved) : previous));
            if (failed.length) {
                setFillError(
                    tr('Updated {0} entries; {1} failed. Retry to update the remaining entries.', [
                        saved.length,
                        failed.length,
                    ]),
                );
            } else {
                setFillOpen(false);
                setFillResult(tr('Filled {0} entries from budget-entry amounts.', [saved.length]));
            }
        } catch (error: unknown) {
            setFillError(error instanceof Error ? error.message : tr('Failed to fill yearly budget values.'));
        } finally {
            setFillBusy(false);
            fillInFlight.current = false;
        }
    };

    const getLineIdForBudgetEntry = useCallback(
        async (budgetEntryId: string): Promise<string | null> => {
            if (!activeTeamId || !year) return null;

            const arr = await listYearlyBudgetLines(year);
            const found = arr.find((x) => x.budgetEntryId === budgetEntryId);
            return found?.lineId ?? null;
        },
        [activeTeamId, year],
    );

    const openEdit = useCallback(
        async (budgetEntryId: string, name: string, shownAmount: number, lineId?: string) => {
            setModalErr(null);

            let effectiveLineId: string | undefined = lineId;
            if (!effectiveLineId) {
                try {
                    effectiveLineId = (await getLineIdForBudgetEntry(budgetEntryId)) ?? undefined;
                } catch (e: any) {
                    setModalErr(e?.message ?? tr('Failed to resolve line id for this e.'));
                }
            }

            if (!effectiveLineId) {
                setModalErr(tr('Cannot edit: missing line identifier for this entry.'));
            }

            setCurrentEntry({ budgetEntryId, name, lineId: effectiveLineId ?? '' });
            setCurrentAmount(String(round2(shownAmount)));
            setModalOpen(true);
        },
        [getLineIdForBudgetEntry],
    );

    const closeModal = () => {
        setModalOpen(false);
        setModalErr(null);
        setCurrentEntry(null);
        setCurrentAmount('');
    };

    const submitEdit = async () => {
        if (!activeTeamId || !currentEntry) return;
        const { budgetEntryId, lineId } = currentEntry;
        if (!lineId) {
            setModalErr(tr('Cannot edit: missing line identifier.'));
            return;
        }

        const val = clampMoney(currentAmount);

        setModalBusy(true);
        setModalErr(null);
        try {
            const headerId = await fetchHeaderIdIfNeeded();
            await patchYearlyBudgetLine(headerId, lineId, round2(val));
            // optimistic local update
            setTree((prev) => {
                if (!prev) return prev;
                const next = { ...prev, categories: { ...prev.categories } };
                outer: for (const cat of Object.values(next.categories)) {
                    cat.subcategories = { ...cat.subcategories };
                    for (const sub of Object.values(cat.subcategories)) {
                        const entry = sub.entries[budgetEntryId];
                        if (entry) {
                            sub.entries = {
                                ...sub.entries,
                                [budgetEntryId]: { ...entry, amountPlanned: round2(val) },
                            };
                            break outer;
                        }
                    }
                }
                return next;
            });

            closeModal();
        } catch (e: any) {
            setModalErr(e?.message ?? tr('Failed to update amount'));
        } finally {
            setModalBusy(false);
        }
    };

    const deleteEntry = useCallback(
        async (budgetEntryId: string, lineId?: string) => {
            if (!activeTeamId || !year) return;
            try {
                const headerId = await fetchHeaderIdIfNeeded();
                let resolvedLineId = lineId;
                if (!resolvedLineId) {
                    resolvedLineId = (await getLineIdForBudgetEntry(budgetEntryId)) ?? undefined;
                }
                if (!resolvedLineId) {
                    setError(tr('Cannot delete: missing line id.'));
                    return;
                }

                await deleteYearlyBudgetLine(headerId, resolvedLineId);
                // optimistic local removal
                setTree((prev) => {
                    if (!prev) return prev;
                    const next = { ...prev, categories: { ...prev.categories } };
                    outer: for (const cat of Object.values(next.categories)) {
                        cat.subcategories = { ...cat.subcategories };
                        for (const sub of Object.values(cat.subcategories)) {
                            if (sub.entries[budgetEntryId]) {
                                const newEntries = { ...sub.entries };
                                delete newEntries[budgetEntryId];
                                sub.entries = newEntries;
                                break outer;
                            }
                        }
                    }
                    return next;
                });
            } catch (e: any) {
                setError(e?.message ?? tr('Failed to delete entry'));
            }
        },
        [activeTeamId, year, fetchHeaderIdIfNeeded, getLineIdForBudgetEntry],
    );

    const presentEntryIds = useMemo(() => {
        const s = new Set<string>();
        if (!tree?.categories) return s;
        for (const cat of Object.values(tree.categories)) {
            for (const sub of Object.values(cat.subcategories)) {
                for (const e of Object.values(sub.entries)) s.add(e.id);
            }
        }
        return s;
    }, [tree]);

    const availableToAdd = useMemo(() => {
        const out: Array<{
            entryId: string;
            subcategoryId: string;
            subcategoryName: string;
            categoryId: string;
            categoryName: string;
            defaultAmount: number;
        }> = [];

        for (const be of entries ?? []) {
            if (presentEntryIds.has(be.entryId)) continue;
            const subId = be.subcategoryId;
            const catId = be.categoryId;

            const sub = subcategoryById[subId];
            const cat = categoryById[catId];

            out.push({
                entryId: be.entryId,
                subcategoryId: subId,
                subcategoryName: sub?.subcategoryDisplayName ?? '—',
                categoryId: cat?.categoryId ?? catId,
                categoryName: cat?.categoryDisplayName ?? '—',
                defaultAmount: toNumberSafe(be.expectedAbsoluteAnnualAmount, 0),
            });
        }

        const q = search.trim().toLowerCase();
        return q
            ? out.filter(
                  (r) =>
                      r.categoryName.toLowerCase().includes(q) || r.subcategoryName.toLowerCase().includes(q),
              )
            : out;
    }, [entries, presentEntryIds, categoryById, subcategoryById, search]);

    const addLine = useCallback(
        async (budgetEntryId: string, amountOverride?: number) => {
            try {
                setAddBusy(true);
                setAddErr(null);
                const headerId = await fetchHeaderIdIfNeeded();

                const body: any = { budgetEntryIds: [budgetEntryId] };
                if (typeof amountOverride === 'number' && Number.isFinite(amountOverride)) {
                    body.amountOverrides = { [budgetEntryId]: amountOverride };
                }

                await addYearlyBudgetLines(headerId, body);
                await load();
                setAddOpen(false);
                setSearch('');
            } catch (e: any) {
                setAddErr(e?.message ?? tr('Failed to add e'));
            } finally {
                setAddBusy(false);
            }
        },
        [fetchHeaderIdIfNeeded, load],
    );

    const deleteYearlyBudget = useCallback(async () => {
        if (!activeTeamId || !year) return;
        setDelBusy(true);
        setDelErr(null);
        try {
            const headerId = await fetchHeaderIdIfNeeded();
            await apiDeleteYearlyBudget(headerId);
            setDelOpen(false);
            return true;
        } catch (e: any) {
            setDelErr(e?.message ?? tr('Failed to delete yearly budget'));
            return false;
        } finally {
            setDelBusy(false);
        }
    }, [activeTeamId, year, fetchHeaderIdIfNeeded]);

    return {
        fillOpen,
        setFillOpen,
        fillBusy,
        fillError,
        setFillError,
        fillResult,
        setFillResult,
        fillProgress,
        fillTotal,
        fillPlan,
        fillFromBudgetEntries,
        // ids
        year,

        // context mirrors
        categoryById,
        subcategoryById,
        entryById,

        // fetch state
        loading: loading || loadingContext,
        error,
        load,

        // data
        tree,
        computed,
        cardSort,
        setCardSort,

        // edit modal
        modalOpen,
        modalBusy,
        modalErr,
        currentEntry,
        currentAmount,
        setCurrentAmount,
        openEdit,
        closeModal,
        submitEdit,

        // add modal
        addOpen,
        setAddOpen,
        addBusy,
        addErr,
        setAddErr,
        search,
        setSearch,
        availableToAdd,
        addLine,

        // delete modal
        delOpen,
        setDelOpen,
        delBusy,
        delErr,
        setDelErr,
        deleteYearlyBudget,

        // helpers
        formatMoney,
        round2,
        clampMoney,
        isFiniteNumber,
        deleteEntry,
    };
}

/* helpers */

function formatMoney(n: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 2,
        }).format(n);
    } catch {
        return `${(n ?? 0).toFixed(2)}`;
    }
}

function round2(n: number) {
    return Math.round((n ?? 0) * 100) / 100;
}

function clampMoney(input: string): number {
    if (!input?.trim()) return 0;
    const n = Number(input);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, round2(n));
}

function isFiniteNumber(s: string) {
    if (!s?.trim()) return true; // allow empty -> treated as 0
    const n = Number(s);
    return Number.isFinite(n) && n >= 0;
}

function toNumberSafe(v: string | number | null | undefined, fallback = 0): number {
    if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
    if (typeof v === 'string') {
        const n = Number(v);
        return Number.isFinite(n) ? n : fallback;
    }
    return fallback;
}
