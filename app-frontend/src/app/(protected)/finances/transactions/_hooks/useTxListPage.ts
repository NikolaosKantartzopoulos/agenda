'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { keepPreviousData, useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import { deleteTransaction, listTransactions } from '@/app/(protected)/finances/_api/transactions-api';
import { useMeContext } from '@/contexts/me-context';
import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { FiltersState, SortDir, SortKey, TxListKind, TxRow } from '../_components/types';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { invalidateTransactionCache } from '../_helpers/invalidateTransactionCache';
import { normalizeGreek } from '@/lib/ui/utilities';
import { toTxDateOnly } from '../_utils/txDateRange';
import { readTxListFilters, writeTxListSearchParams } from '../_utils/txListSearchParams';

const TX_LIST_KINDS: TxListKind[] = ['ongoing', 'per-year', 'one-off'];

function isTxListKind(value: string): value is TxListKind {
    return (TX_LIST_KINDS as readonly string[]).includes(value);
}

export type UseTxListPageOptions = {
    fetchPath: TxListKind | 'all' | string;
    defaultSortBy?: SortKey;
    defaultSortDir?: SortDir;
};

export default function useTxListPage(opts: UseTxListPageOptions) {
    const { fetchPath, defaultSortBy = 'date', defaultSortDir = 'desc' } = opts;

    const router = useRouter();
    const searchParams = useSearchParams();
    const { activeTeamId, userContextData } = useMeContext();

    // New context hook (from /context endpoint)
    const {
        categories: ctxCategories,
        subcategories: ctxSubcategories,
        categoryById,
        subcategoryById,
        entryById,
    } = useFinances();

    // UI helpers (colors, money, labelForEntry, etc.)
    const {
        money,
        colorForCategory,
        colorForSubcategory,
        colorForUser,
        labelForEntry,
        colorForEntryId
    } = useFinancesUi();

    // Compatibility helpers that older screens expect
    const categories = React.useMemo(
        () => ctxCategories.map(c => ({ id: c.categoryId, displayName: c.categoryDisplayName })),
        [ctxCategories]
    );

    const subcategoryOptions = React.useMemo(
        () => ctxSubcategories.map(s => ({
            id: s.subcategoryId,
            displayName: s.subcategoryDisplayName,
            categoryId: s.categoryId,
        })),
        [ctxSubcategories]
    );

    const subcategoriesByCat = React.useMemo(() => {
        const member2: Record<string, Array<{ id: string; displayName: string }>> = {};
        for (const ctxSubcategory of ctxSubcategories) {
            const arr = member2[ctxSubcategory.categoryId] ?? (member2[ctxSubcategory.categoryId] = []);
            arr.push({ id: ctxSubcategory.subcategoryId, displayName: ctxSubcategory.subcategoryDisplayName });
        }
        for (const key2 of Object.keys(member2)) {
            member2[key2].sort((a, b) => a.displayName.localeCompare(b.displayName, undefined, { sensitivity: 'base' }));
        }
        return member2;
    }, [ctxSubcategories]);

    const getCategory = React.useCallback(
        (id?: string | null) =>
            id ? (categoryById[id] ? { id, displayName: categoryById[id].categoryDisplayName } : undefined) : undefined,
        [categoryById]
    );
    const getSubcategory = React.useCallback(
        (id?: string | null) =>
            id ? (subcategoryById[id] ? { id, displayName: subcategoryById[id].subcategoryDisplayName } : undefined) : undefined,
        [subcategoryById]
    );

    const getTxForCategory = React.useCallback(
        (categoryId?: string) => (categoryId ? categoryById[categoryId]?.categoryTransactionType ?? undefined : undefined),
        [categoryById]
    );

    // resolve team member display name
    const teamMembers = userContextData?.currentTeam?.teamMembers ?? [];
    const resolveUsername = React.useCallback(
        (u?: string | null) => {
            if (!u) return null;
            const tm = teamMembers.find(t => t.username === u);
            return tm?.displayName || u;
        },
        [teamMembers]
    );

    const getEntryOwnerUsername = React.useCallback(
        (r: TxRow) => {
            const be = r.budgetEntryId ? entryById[r.budgetEntryId] : undefined;
            return (be?.budgetEntryTiedUserUsername ?? r.username ?? null) as string | null;
        },
        [entryById]
    );

    const getEntryLabel = React.useCallback(
        (r: TxRow) => {
            if (r.budgetEntryId) {
                const be = entryById[r.budgetEntryId];
                if (be?.entryDisplayName) return be.entryDisplayName;
                const user2 = be?.budgetEntryTiedUserUsername ?? r.username ?? null;
                return labelForEntry({ username: user2 });
            }
            return labelForEntry({ username: r.username ?? null });
        },
        [entryById, labelForEntry]
    );

    const getEntryColor = React.useCallback(
        (r: TxRow) =>
    {
        return colorForEntryId(r.budgetEntryId)
    },
        [colorForEntryId]
    );

    // ── filters from URL
    const [filters, setFilters] = React.useState(() => readTxListFilters(searchParams));

    const prevCategoryIdRef = React.useRef(filters.categoryId);
    const prevSubcategoryIdRef = React.useRef(filters.subcategoryId);

    // sorting from URL
    const [sortBy, setSortBy] = React.useState<SortKey>((searchParams.get('sortBy') as SortKey) ?? defaultSortBy);
    const [sortDir, setSortDir] = React.useState<SortDir>((searchParams.get('sortDir') as SortDir) ?? defaultSortDir);

    // drawer
    const [openFilters, setOpenFilters] = React.useState(false);

    // URL sync
    const listSearch = React.useMemo(
        () => writeTxListSearchParams(filters, sortBy, sortDir),
        [filters, sortBy, sortDir],
    );
    React.useEffect(() => {
        router.replace(`?${listSearch}`, { scroll: false });
    }, [listSearch, router]);

    // TanStack Query: fetch & cache. "all" merges the three kind lists client-side.

    const queryClient = useQueryClient();
    const fetchKinds = React.useMemo(
        () => (fetchPath === 'all' ? TX_LIST_KINDS : [fetchPath]),
        [fetchPath],
    );
    const teamKey = activeTeamId ?? 'no-team';

    const queryResults = useQueries({
        queries: fetchKinds.map((kind) => ({
            queryKey: ['tx', teamKey, kind] as const,
            queryFn: () => listTransactions(kind),
            enabled: !!activeTeamId,
            staleTime: 2 * 60_000,
            gcTime: 10 * 60_000,
            refetchOnWindowFocus: false,
            placeholderData: keepPreviousData,
        })),
    });

    const firstKindRows = queryResults[0]?.data;
    const secondKindRows = queryResults[1]?.data;
    const thirdKindRows = queryResults[2]?.data;
    const rows = React.useMemo(() => {
        const dataByIndex = [firstKindRows, secondKindRows, thirdKindRows];
        return fetchKinds.flatMap((kind, index) => {
            const data = (dataByIndex[index] ?? []) as TxRow[];
            if (!isTxListKind(kind)) return data;
            return data.map((row) => ({ ...row, kind }));
        });
    }, [fetchKinds, firstKindRows, secondKindRows, thirdKindRows]);

    const loading = queryResults.some((result) => result.isLoading);
    const isFetching = queryResults.some((result) => result.isFetching);
    const error = queryResults.find((result) => result.error)?.error ?? null;

    // Search only the transaction details, normalized for case and Greek accents.
    const preparedRows: TxRow[] = React.useMemo(() => (
        rows.map(r => ({ ...r, _searchHaystack: normalizeGreek(r.note ?? '') }))
    ), [rows]);

    // Public refetch: invalidate all tx caches + refetch this list
    const refetch = React.useCallback(async () => {
        await invalidateTransactionCache(queryClient, activeTeamId);
        if (!activeTeamId) return;
        await Promise.all(fetchKinds.map((kind) =>
            queryClient.refetchQueries({ queryKey: ['tx', activeTeamId, kind] }),
        ));
    }, [queryClient, activeTeamId, fetchKinds]);

    // Clear subcategory/budgetEntry when category truly changes.
    // An update that sets category and subcategory together keeps the subcategory,
    // even when that subcategory belongs to a different category.
    React.useEffect(() => {
        const prev = prevCategoryIdRef.current;
        const prevSub = prevSubcategoryIdRef.current;
        const curr = filters.categoryId;
        if (prev === curr) return;
        prevCategoryIdRef.current = curr;

        const subcategorySetTogether = prevSub !== filters.subcategoryId && filters.subcategoryId !== '';
        if (subcategorySetTogether) return;

        if (!curr) {
            setFilters(p => ({ ...p, subcategoryId: '', budgetEntryId: '' }));
            return;
        }

        const validSubcats = subcategoriesByCat[curr] ?? [];
        const hasValidSub =
            !!filters.subcategoryId && validSubcats.some(s => s.id === filters.subcategoryId);

        if (!hasValidSub) {
            setFilters(p => ({ ...p, subcategoryId: '', budgetEntryId: '' }));
        } else {
            setFilters(p => ({ ...p, budgetEntryId: '' }));
        }
    }, [filters.categoryId, filters.subcategoryId, subcategoriesByCat]);

    // Clear budgetEntry only when subcategory changes
    React.useEffect(() => {
        const prev = prevSubcategoryIdRef.current;
        const curr = filters.subcategoryId;
        if (prev === curr) return;
        prevSubcategoryIdRef.current = curr;
        setFilters(p => ({ ...p, budgetEntryId: '' }));
    }, [filters.subcategoryId]);

    // computed options for selects
    const subcatsOfSelected = React.useMemo(() => {
        const list = filters.categoryId ? (subcategoriesByCat[filters.categoryId] ?? []) : [];
        if (!filters.subcategoryId || list.some((sub) => sub.id === filters.subcategoryId)) return list;
        const selected = subcategoryOptions.find((sub) => sub.id === filters.subcategoryId);
        return selected ? [...list, { id: selected.id, displayName: selected.displayName }] : list;
    }, [filters.categoryId, filters.subcategoryId, subcategoriesByCat, subcategoryOptions]);

    const entriesOfSelectedSubcat = React.useMemo(() => {
        if (!filters.subcategoryId) return [];
        const set = new Map<string, { id: string; username: string | null; label: string }>();
        for (const row2 of rows) {
            if (row2.subcategoryId === filters.subcategoryId && row2.budgetEntryId && !set.has(row2.budgetEntryId)) {
                const label = getEntryLabel(row2);
                set.set(row2.budgetEntryId, {
                    id: row2.budgetEntryId,
                    username: getEntryOwnerUsername(row2),
                    label,
                });
            }
        }
        return Array.from(set.values());
    }, [filters.subcategoryId, rows, getEntryOwnerUsername, getEntryLabel]);

    // helpers
    const fmtDate = (iso: string | Date | null | undefined) => formatDate(iso);
    const moneyFmt = (n: number) => money.format(n);
    const getCategoryName = (id?: string | null) => (id ? (getCategory(id)?.displayName ?? id) : '');
    const getSubcategoryName = (id?: string | null) => (id ? (getSubcategory(id)?.displayName ?? id) : '');
    const getEffectiveType = (r: TxRow) => r.type ?? getTxForCategory(r.categoryId ?? undefined);

    // Client-side filtering (date range is day-inclusive)

    const filtered = React.useMemo(() => {
        const noteQuery = normalizeGreek(filters.q.trim());

        // Build local start-of-day / end-of-day to avoid off-by-one drift
        const fromDateStart = filters.dateFrom
            ? new Date(filters.dateFrom + 'T00:00:00')
            : null;
        const toDateEnd = filters.dateTo
            ? (() => {
                const date2 = new Date(filters.dateTo + 'T00:00:00');
                date2.setHours(23, 59, 59, 999);
                return date2;
            })()
            : null;

        const minAmt = filters.amountFrom ? Number(filters.amountFrom) : null;
        const maxAmt = filters.amountTo ? Number(filters.amountTo) : null;

        return preparedRows.filter((r) => {
            if (fromDateStart || toDateEnd) {
                const date3 = r.transactionDate ? new Date(r.transactionDate) : null;
                if (!date3) return false;
                if (fromDateStart && date3 < fromDateStart) return false;
                if (toDateEnd && date3 > toDateEnd) return false;
            }
            if (filters.categoryId && r.categoryId !== filters.categoryId) return false;
            if (filters.subcategoryId && r.subcategoryId !== filters.subcategoryId) return false;
            if (filters.budgetEntryId && r.budgetEntryId !== filters.budgetEntryId) return false;
            if (filters.username && (r.username ?? '') !== filters.username) return false;
            const effType = r.type ?? getTxForCategory(r.categoryId ?? undefined);
            if (filters.type && effType !== filters.type) return false;

            const amt = Number(r.amount ?? 0);
            if (minAmt !== null && !(amt >= minAmt)) return false;
            if (maxAmt !== null && !(amt <= maxAmt)) return false;

            if (noteQuery) {
                const haystack = r._searchHaystack ?? '';
                if (!haystack.includes(noteQuery)) return false;
            }
            return true;
        });
    }, [preparedRows, filters, getTxForCategory]);

    // sorting
    // sorting
    const sorted = React.useMemo(() => {
        const arr = [...filtered];
        const dirMul = sortDir === 'asc' ? 1 : -1;
        const valFor = (r: TxRow, key: SortKey): number | string => {
            switch (key) {
                case 'amount': return Number(r.amount ?? 0);
                case 'note': return (r.note ?? '').toLowerCase();
                case 'category': return (r.categoryId ? getCategory(r.categoryId)?.displayName : '') ?? '';
                case 'subcategory': return (r.subcategoryId ? getSubcategory(r.subcategoryId)?.displayName : '') ?? '';
                case 'user': return getEntryLabel(r).toLowerCase();
                // ISO strings sort chronologically without parsing Date
                case 'date': return r.transactionDate ?? '';
                case 'type': {
                    const text2 = r.type ?? getTxForCategory(r.categoryId ?? undefined);
                    return text2 ?? '';
                }
            }
        };

        arr.sort((a, b) => {
            const va = valFor(a, sortBy);
            const vb = valFor(b, sortBy);

            if (va < vb) return -1 * dirMul;
            if (va > vb) return  1 * dirMul;

            // TIEBREAKERS
            if (sortBy === 'date') {
                // Compare ISO strings directly instead of constructing Date objects
                const ua = a.updatedAt ?? '';
                const ub = b.updatedAt ?? '';
                if (ua !== ub) return (ua < ub ? -1 : 1) * (sortDir === 'asc' ? 1 : -1);
            }

            const ta = a.transactionDate ?? '';
            const tb = b.transactionDate ?? '';
            if (ta !== tb) return (ta < tb ? -1 : 1) * (sortDir === 'asc' ? 1 : -1);

            return a.id.localeCompare(b.id);
        });

        return arr;
    }, [filtered, sortBy, sortDir, getCategory, getSubcategory, getTxForCategory, getEntryLabel]);

    const toggleSort = React.useCallback((key: SortKey) => {
        if (sortBy === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
        else { setSortBy(key); setSortDir(key === 'date' || key === 'amount' ? 'desc' : 'asc'); }
    }, [sortBy]);

    const activeFilterCount = React.useMemo(() => {
        const { q: _q, ...rest } = filters;
        return Object.values(rest).filter(Boolean).length;
    }, [filters]);

    // Delete mutation (optimistic)
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            if (!activeTeamId) throw new Error(tr("No team"));
            await deleteTransaction(id);
            return id;
        },
        onMutate: async (id) => {
            const snapshots: Array<{ key: readonly [string, string, string]; prev: TxRow[] }> = [];
            for (const kind of fetchKinds) {
                const key = ['tx', teamKey, kind] as const;
                await queryClient.cancelQueries({ queryKey: key });
                const prev = queryClient.getQueryData<TxRow[]>(key);
                if (!prev?.some((row) => row.id === id)) continue;
                queryClient.setQueryData<TxRow[]>(key, prev.filter((row) => row.id !== id));
                snapshots.push({ key, prev });
            }
            return { snapshots };
        },
        onError: (_err, _id, ctx) => {
            ctx?.snapshots.forEach(({ key, prev }) => queryClient.setQueryData(key, prev));
        },
        onSettled: () => {
            void invalidateTransactionCache(queryClient, activeTeamId);
        },
    });

    const [deleteId, setDeleteId] = React.useState<string | null>(null);
    const [deleteError, setDeleteError] = React.useState<string | null>(null);
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const askDelete = (id: string, e?: React.MouseEvent) => { e?.stopPropagation(); setDeleteError(null); setDeleteId(id); };
    const cancelDelete = () => { if (!deleteLoading) { setDeleteId(null); setDeleteError(null); } };
    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            setDeleteLoading(true);
            setDeleteError(null);
            await deleteMutation.mutateAsync(deleteId);
            setDeleteId(null);
        } catch (err: unknown) {
            setDeleteError(err instanceof Error ? err.message : tr("Delete failed"));
        } finally {
            setDeleteLoading(false);
        }
    };

    const clearFilters = () => setFilters(p => ({
        ...p,
        dateFrom: '', dateTo: '', categoryId: '', subcategoryId: '', budgetEntryId: '',
        username: '', amountFrom: '', amountTo: '', type: '' // keep q
    }));

    // Optional: prefetch other kind
    const prefetch = (path: string) => {
        if (!activeTeamId) return;
        const key = ['tx', activeTeamId, path] as const;
        return queryClient.prefetchQuery({
            queryKey: key,
            queryFn: () => listTransactions(path),
            staleTime: 2 * 60_000,
        });
    };

    return {
        // data
        loading, error: error ? String(error) : null, rows, sorted,

        // filters + drawer
        filters, setFilters, openFilters, setOpenFilters, clearFilters, activeFilterCount, listSearch,

        // sorting
        sortBy, sortDir, toggleSort,
        getEntryLabel, getEntryColor,

        // derived selects
        subcatsOfSelected, entriesOfSelectedSubcat,

        // helpers / format
        fmtDate, moneyFmt, getCategoryName, getSubcategoryName, getEffectiveType, toDateOnly: toTxDateOnly,

        // colors & names
        resolveUsername, categories, subcategoryOptions, colorForCategory, colorForSubcategory, colorForUser, teamMembers,

        // delete dialog
        deleteId, deleteLoading, deleteError, askDelete, cancelDelete, confirmDelete,

        // extras
        prefetch,
        isFetching,

        // Exposed so pages can force a fresh fetch after bulk operations
        refetch,
    };
}
