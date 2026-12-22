'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { bulkDeleteTransactions } from '@/app/(protected)/finances/_api/transactions-api';
import useTxListPage from '../../../_hooks/useTxListPage';
import type { FiltersState, TxListKind, TxRow } from '../../../_components/types';
import { formatTxRangeLabel } from '../../../_utils/txDateRange';
import { transactionEditHref } from '../../../_utils/transactionEditHref';
import { transactionDuplicateHref } from '../../../_utils/transactionDuplicateHref';
import {
    copyTextToClipboard,
    downloadTextFile,
    formatTransactionsForLlm,
    isoLocalDate,
} from '../../../_utils/formatTxForLlm';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { readStoredBoolean } from '@/lib/prefs/storage';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

export type TxKind = TxListKind | 'all';

const PAGE_SIZE = 25;

export function useTxAllPage(kind: TxKind) {
    const router = useRouter();
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const [showSummary, setShowSummary] = useStoredBooleanPreference(
        PREF_KEYS.financesTransactionsShowSummary,
        false,
    );
    const showSummaryInitRef = React.useRef(false);

    React.useEffect(() => {
        if (showSummaryInitRef.current) return;
        if (readStoredBoolean(PREF_KEYS.financesTransactionsShowSummary) == null) {
            setShowSummary(isDesktop);
        }
        showSummaryInitRef.current = true;
    }, [isDesktop, setShowSummary]);

    const list = useTxListPage({ fetchPath: kind });
    const {
        error,
        sorted,
        filters,
        setFilters,
        setOpenFilters,
        toDateOnly,
        refetch,
        getCategoryName,
        getSubcategoryName,
        getEntryLabel,
        getEffectiveType,
    } = list;

    const [page, setPage] = React.useState(1);
    const [searchTerm, setSearchTerm] = React.useState(filters.q || '');

    React.useEffect(() => {
        setPage(1);
    }, [filters, list.sortBy, list.sortDir]);

    const paginatedRows = React.useMemo(() => {
        const startIndex = (page - 1) * PAGE_SIZE;
        return sorted.slice(startIndex, startIndex + PAGE_SIZE);
    }, [sorted, page]);

    const previousQueryRef = React.useRef(filters.q);
    React.useEffect(() => {
        const previousQuery = previousQueryRef.current;
        previousQueryRef.current = filters.q;
        if (previousQuery !== '' && filters.q === '') setSearchTerm('');
    }, [filters.q]);

    React.useEffect(() => {
        const timeoutId = setTimeout(() => {
            setFilters((prev) => prev.q === searchTerm ? prev : { ...prev, q: searchTerm });
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [searchTerm, setFilters]);

    const rangeLabel = React.useMemo(
        () => formatTxRangeLabel(filters, toDateOnly),
        [filters, toDateOnly]
    );

    const goToUpdate = React.useCallback((r: TxRow) => {
        const rowKind = r.kind ?? kind;
        if (rowKind === 'all') return;
        const returnTo = `/finances/transactions/${kind}/all?${list.listSearch}`;
        router.push(transactionEditHref(rowKind, r, returnTo));
    }, [kind, list.listSearch, router]);

    const goToDuplicate = React.useCallback((row: TxRow) => {
        const rowKind = row.kind ?? kind;
        if (rowKind === 'all') return;
        router.push(transactionDuplicateHref(rowKind, row));
    }, [kind, router]);

    const onSummaryCategoryClick = React.useCallback((catId: string | null | undefined) => {
        if (!catId) return;
        setFilters((prev) => ({
            ...prev,
            categoryId: catId,
            subcategoryId: '',
            budgetEntryId: '',
        }));
        setOpenFilters(false);
    }, [setFilters, setOpenFilters]);

    const applyDatePreset = React.useCallback((patch: Pick<FiltersState, 'dateFrom' | 'dateTo'>) => {
        setFilters((prev) => ({ ...prev, ...patch }));
    }, [setFilters]);

    const [llmNotice, setLlmNotice] = React.useState<'copied' | 'downloaded' | null>(null);
    const llmCopiedTimer = React.useRef<number | null>(null);

    React.useEffect(() => () => {
        if (llmCopiedTimer.current != null) window.clearTimeout(llmCopiedTimer.current);
    }, []);

    const llmExport = React.useCallback(() => {
        return formatTransactionsForLlm({
            listKind: kind,
            rangeLabel,
            rows: sorted.map((row) => ({
                date: isoLocalDate(row.transactionDate),
                type: getEffectiveType(row) ?? '',
                amount: Number(row.amount ?? 0),
                category: getCategoryName(row.categoryId) || '',
                subcategory: getSubcategoryName(row.subcategoryId) || '',
                entry: getEntryLabel(row),
                kind: row.kind ?? (kind === 'all' ? '' : kind),
                note: row.note ?? '',
            })),
        });
    }, [
        sorted,
        kind,
        rangeLabel,
        getEffectiveType,
        getCategoryName,
        getSubcategoryName,
        getEntryLabel,
    ]);

    const showLlmNotice = React.useCallback((notice: 'copied' | 'downloaded') => {
        if (llmCopiedTimer.current != null) window.clearTimeout(llmCopiedTimer.current);
        setLlmNotice(notice);
        llmCopiedTimer.current = window.setTimeout(() => setLlmNotice(null), 2000);
    }, []);

    const copyListedForLlm = React.useCallback(async () => {
        const copied = await copyTextToClipboard(llmExport());
        if (copied) showLlmNotice('copied');
    }, [llmExport, showLlmNotice]);

    const downloadListedForLlm = React.useCallback(() => {
        const day = isoLocalDate(new Date());
        downloadTextFile(`transactions-${kind}-${day}.txt`, llmExport());
        showLlmNotice('downloaded');
    }, [llmExport, kind, showLlmNotice]);

    const clearFilters = React.useCallback(() => {
        setSearchTerm('');
        setFilters({
            dateFrom: '',
            dateTo: '',
            categoryId: '',
            subcategoryId: '',
            budgetEntryId: '',
            username: '',
            amountFrom: '',
            amountTo: '',
            type: '',
            q: '',
        });
    }, [setFilters]);

    const [bulkOpen, setBulkOpen] = React.useState(false);
    const [bulkPhrase, setBulkPhrase] = React.useState('');
    const [bulkLoading, setBulkLoading] = React.useState(false);
    const [bulkError, setBulkError] = React.useState<string | null>(null);

    const bulkCount = sorted.length;
    const bulkEnabled = bulkPhrase.trim() === 'delete' && bulkCount > 0;

    const openBulk = () => {
        setBulkError(null);
        setBulkPhrase('');
        setBulkOpen(true);
    };
    const closeBulk = () => setBulkOpen(false);

    const doBulkDelete = async () => {
        if (!bulkEnabled) return;
        setBulkLoading(true);
        setBulkError(null);
        try {
            const idsByKind = new Map<TxListKind, string[]>();
            for (const row of sorted) {
                const rowKind = row.kind ?? (kind === 'all' ? null : kind);
                if (!rowKind || !row.id) continue;
                const ids = idsByKind.get(rowKind) ?? [];
                ids.push(row.id);
                idsByKind.set(rowKind, ids);
            }
            await Promise.all(
                [...idsByKind].map(([rowKind, ids]) => bulkDeleteTransactions(rowKind, ids)),
            );
            closeBulk();
            await refetch();
        } catch (e: unknown) {
            setBulkError(e instanceof Error ? e.message : tr("Bulk delete failed"));
        } finally {
            setBulkLoading(false);
        }
    };

    return {
        kind,
        isDesktop,
        showSummary,
        setShowSummary,
        page,
        setPage,
        pageSize: PAGE_SIZE,
        searchTerm,
        setSearchTerm,
        paginatedRows,
        rangeLabel,
        goToUpdate,
        goToDuplicate,
        onSummaryCategoryClick,
        applyDatePreset,
        llmNotice,
        copyListedForLlm,
        downloadListedForLlm,
        bulkOpen,
        bulkPhrase,
        setBulkPhrase,
        bulkLoading,
        bulkError,
        bulkCount,
        bulkEnabled,
        openBulk,
        closeBulk,
        doBulkDelete,
        ...list,
        clearFilters,
    };
}
