'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import {
    financesKeys,
    getFinancesContext,
    createCategory as apiCreateCategory,
    updateCategory as apiUpdateCategory,
    deleteCategory as apiDeleteCategory,
    createSubcategory as apiCreateSubcategory,
    updateSubcategory as apiUpdateSubcategory,
    deleteSubcategory as apiDeleteSubcategory,
    createBudgetEntry as apiCreateBudgetEntry,
    updateBudgetEntry as apiUpdateBudgetEntry,
    deleteBudgetEntry as apiDeleteBudgetEntry,
} from '@/lib/api/v1/finances/finances-api';
import { invalidateFinancesContext } from '@/app/(protected)/finances/_helpers/invalidateFinancesContext';
import type {
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
    FinancialBudgetEntryContextDto,
    FinancesContextResponse,
} from '@/lib/api/v1/finances/finances-types';

type UseFinancesOptions = {
    /** When set, skip the /finances/context fetch and use this payload (e.g. home dashboard bundle). */
    contextOverride?: FinancesContextResponse | null;
};

export function useFinances(options?: UseFinancesOptions) {
    const qc = useQueryClient();
    const { activeTeamId, isLoaded } = useMeContext();
    const contextOverride = options?.contextOverride;

    const enabled = Boolean(isLoaded && activeTeamId && contextOverride === undefined);

    const {
        data: queryData,
        isLoading,
        isFetching,
        isFetched,
        error,
        refetch,
    } = useQuery({
        queryKey: financesKeys.context(activeTeamId || 'missing'),
        queryFn: () => getFinancesContext(activeTeamId!),
        enabled,
        staleTime: 10 * 60_000, // 10 minutes (data is considered fresh)
        gcTime: 15 * 60_000,    // 15 minutes (how long it stays in memory after unmounting)
    });

    const data = contextOverride !== undefined ? (contextOverride ?? undefined) : queryData;

    const categories = data?.categories ?? [];
    const subcategories = data?.subcategories ?? [];
    const entries = data?.entries ?? [];

    // Fast lookup maps
    const categoryById = React.useMemo(() => {
        const m: Record<string, FinancialCategoryContextDto> = {};
        for (const c of categories) m[c.categoryId] = c;
        return m;
    }, [categories]);

    const subcategoryById = React.useMemo(() => {
        const m: Record<string, FinancialSubcategoryContextDto> = {};
        for (const s of subcategories) m[s.subcategoryId] = s;
        return m;
    }, [subcategories]);

    const entryById = React.useMemo(() => {
        const m: Record<string, FinancialBudgetEntryContextDto> = {};
        for (const e of entries) m[e.entryId] = e;
        return m;
    }, [entries]);

    const invalidateContext = async () => {
        await invalidateFinancesContext(qc, activeTeamId);
    };

    /* Mutations with invalidation */
    const mCreateCategory = useMutation({
        mutationFn: (payload: Parameters<typeof apiCreateCategory>[1]) =>
            apiCreateCategory(activeTeamId!, payload),
        onSuccess: invalidateContext,
    });

    const mUpdateCategory = useMutation({
        mutationFn: ({ categoryId, patch }: { categoryId: string; patch: Parameters<typeof apiUpdateCategory>[2] }) =>
            apiUpdateCategory(activeTeamId!, categoryId, patch),
        onSuccess: invalidateContext,
    });

    const mDeleteCategory = useMutation({
        mutationFn: (categoryId: string) => apiDeleteCategory(activeTeamId!, categoryId),
        onSuccess: invalidateContext,
    });

    const mCreateSubcategory = useMutation({
        mutationFn: ({ categoryId, payload }: { categoryId: string; payload: Parameters<typeof apiCreateSubcategory>[2] }) =>
            apiCreateSubcategory(activeTeamId!, categoryId, payload),
        onSuccess: invalidateContext,
    });

    const mUpdateSubcategory = useMutation({
        mutationFn: ({ subcategoryId, patch }: { subcategoryId: string; patch: Parameters<typeof apiUpdateSubcategory>[2] }) =>
            apiUpdateSubcategory(activeTeamId!, subcategoryId, patch),
        onSuccess: invalidateContext,
    });

    const mDeleteSubcategory = useMutation({
        mutationFn: ({ subcategoryId, forceIfNoTransactions }: { subcategoryId: string; forceIfNoTransactions?: boolean }) =>
            apiDeleteSubcategory(activeTeamId!, subcategoryId, forceIfNoTransactions),
        onSuccess: invalidateContext,
    });

    const mCreateBudgetEntry = useMutation({
        mutationFn: (payload: Parameters<typeof apiCreateBudgetEntry>[1]) =>
            apiCreateBudgetEntry(activeTeamId!, payload),
        onSuccess: invalidateContext,
    });

    const mUpdateBudgetEntry = useMutation({
        mutationFn: ({ entryId, patch }: { entryId: string; patch: Parameters<typeof apiUpdateBudgetEntry>[2] }) =>
            apiUpdateBudgetEntry(activeTeamId!, entryId, patch),
        onSuccess: invalidateContext,
    });

    const mDeleteBudgetEntry = useMutation({
        mutationFn: (entryId: string) => apiDeleteBudgetEntry(activeTeamId!, entryId),
        onSuccess: invalidateContext,
    });

    return {
        // data
        categories,
        subcategories,
        entries,

        // maps
        categoryById,
        subcategoryById,
        entryById,

        // status
        loadingContext: isLoading || isFetching,
        hasLoadedOnce: isFetched,
        error: error instanceof Error ? error.message : null,

        // actions
        refreshContext: async () => { if (enabled) await refetch(); },

        // getters
        getCategoryById: (id?: string | null) => (id ? categoryById[id] : undefined),
        getSubcategoryById: (id?: string | null) => (id ? subcategoryById[id] : undefined),
        getBudgetEntryById: (id?: string | null) => (id ? entryById[id] : undefined),

        // mutations (same signatures you used before)
        createCategory: mCreateCategory.mutateAsync,
        updateCategory: (categoryId: string, patch: any) => mUpdateCategory.mutateAsync({ categoryId, patch }),
        deleteCategory: mDeleteCategory.mutateAsync,
        createSubcategory: (categoryId: string, payload: any) => mCreateSubcategory.mutateAsync({ categoryId, payload }),
        updateSubcategory: (subcategoryId: string, patch: any) =>
            mUpdateSubcategory.mutateAsync({ subcategoryId, patch }),
        deleteSubcategory: (subcategoryId: string, opts?: { forceIfNoTransactions?: boolean }) =>
            mDeleteSubcategory.mutateAsync({ subcategoryId, forceIfNoTransactions: opts?.forceIfNoTransactions }),
        createBudgetEntry: mCreateBudgetEntry.mutateAsync,
        updateBudgetEntry: (entryId: string, patch: any) => mUpdateBudgetEntry.mutateAsync({ entryId, patch }),
        deleteBudgetEntry: mDeleteBudgetEntry.mutateAsync,
    };
}
