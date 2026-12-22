'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import {
    deleteBudgetEntry,
    getBudgetEntry,
    listBudgetEntries,
    updateBudgetEntry,
} from '@/app/(protected)/finances/_api/budget-entries-api';
import {
    listCategories,
    listSubcategoriesForCategory,
    type CategoryListItem,
    type SubcategoryListItem,
} from '@/app/(protected)/finances/_api/categories-api';
import { invalidateFinancesContext } from '@/app/(protected)/finances/_helpers/invalidateFinancesContext';
import useFinancesError from '@/app/(protected)/finances/_hooks/useFinancesError';
import {
    assigneeTakenOnSubcategory,
    availableAssigneesForSubcategory,
    defaultAssigneeForSubcategory,
    entriesForSubcategory,
    isAssigneeLockedBySubcategory,
    subcategorySharedFrequency,
} from '@/app/(protected)/finances/_utils/budgetEntryRules';
import type {
    FinancialBudgetEntryContextDto,
    FinancialSubcategoryContextDto,
} from '@/lib/api/v1/finances/finances-types';
import {
    linkAnnualMonthly,
    to2,
    type TxFrequency,
} from '../_utils/budgetEntryFormHelpers';

type CategoryDto = CategoryListItem;
type SubcategoryDto = SubcategoryListItem;

export default function useUpdateBudgetEntryPage() {
    const router = useRouter();
    const params = useSearchParams();
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();

    const budgetEntryId = params.get('budgetEntryId') ?? '';
    const [loadingBoot, setLoadingBoot] = React.useState(true);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const { uiError, clearError, handleError } = useFinancesError();

    const [categories, setCategories] = React.useState<CategoryDto[]>([]);
    const [subcategories, setSubcategories] = React.useState<SubcategoryDto[]>([]);
    const [allBudgetEntries, setAllBudgetEntries] = React.useState<
        Awaited<ReturnType<typeof listBudgetEntries>>
    >([]);
    const [originalSubcategoryId, setOriginalSubcategoryId] = React.useState('');

    const [categoryId, setCategoryId] = React.useState('');
    const [subcategoryId, setSubcategoryId] = React.useState('');
    const [assignee, setAssignee] = React.useState<string>('COMMON');

    const [annual, setAnnual] = React.useState<string>('');
    const [monthly, setMonthly] = React.useState<string>('');
    const [frequency, setFrequency] = React.useState<TxFrequency>('ONGOING');
    const [notes, setNotes] = React.useState('');

    const [isDirty, setIsDirty] = React.useState(false);

    const [confirmOpen, setConfirmOpen] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);

    const members = userContextData?.currentTeam?.teamMembers ?? [];
    const memberMap = React.useMemo(() => {
        const member: Record<string, { name: string; color: string | null }> = {};
        for (const member2 of members) {
            member[member2.username] = {
                name: member2.displayName ?? member2.username,
                color: member2.primaryColorHex ?? null,
            };
        }
        return member;
    }, [members]);

    const contextEntries = React.useMemo(
        () =>
            allBudgetEntries.map((e) => ({
                entryId: e.id,
                subcategoryId: e.subcategoryId,
                budgetEntryTiedUserUsername: e.username,
                frequency: e.frequency,
            })) as FinancialBudgetEntryContextDto[],
        [allBudgetEntries]
    );

    const subAsContext = (s: SubcategoryDto): FinancialSubcategoryContextDto => ({
        categoryId: s.categoryId,
        categoryDisplayName: '',
        categoryEffectiveHexColor: null,
        categoryTransactionType: null,
        categoryTransactionTypeDisplayName: null,
        subcategoryId: s.id,
        subcategoryDisplayName: s.displayName,
        subcategoryHexColor: s.hexColor,
        subcategoryEffectiveHexColor: s.effectiveColor ?? s.hexColor,
        subcategoryTiedUsername: s.ownerUsername ?? null,
        absoluteSubcategoryTotalAmount: '0' as FinancialSubcategoryContextDto['absoluteSubcategoryTotalAmount'],
        signedSubcategoryTotalAmount: '0' as FinancialSubcategoryContextDto['signedSubcategoryTotalAmount'],
    });

    const selectedSub = React.useMemo(
        () => subcategories.find((s) => s.id === subcategoryId) ?? null,
        [subcategories, subcategoryId]
    );

    const assigneeLocked = isAssigneeLockedBySubcategory(
        selectedSub ? { subcategoryTiedUsername: selectedSub.ownerUsername } : null
    );

    const availableAssignees = React.useMemo(() => {
        if (!selectedSub) return [];
        return availableAssigneesForSubcategory(
            subAsContext(selectedSub),
            contextEntries.filter((e) => e.subcategoryId === selectedSub.id),
            members,
            budgetEntryId
        );
    }, [selectedSub, contextEntries, members, budgetEntryId]);

    const assigneeConflict =
        !!subcategoryId &&
        assigneeTakenOnSubcategory(subcategoryId, assignee, contextEntries, budgetEntryId);

    const sharedFrequencyFromPeers = React.useMemo(
        () =>
            subcategoryId
                ? subcategorySharedFrequency(subcategoryId, contextEntries, budgetEntryId)
                : null,
        [subcategoryId, contextEntries, budgetEntryId]
    );

    const siblingEntryCount = React.useMemo(
        () =>
            subcategoryId
                ? entriesForSubcategory(subcategoryId, contextEntries).filter(
                      (e) => e.entryId !== budgetEntryId
                  ).length
                : 0,
        [subcategoryId, contextEntries, budgetEntryId]
    );

    const frequencyLockedByTarget =
        sharedFrequencyFromPeers != null && subcategoryId !== originalSubcategoryId;

    React.useEffect(() => {
        if (sharedFrequencyFromPeers) setFrequency(sharedFrequencyFromPeers);
    }, [subcategoryId, sharedFrequencyFromPeers]);

    const handleAnnualChange = (v: string) => {
        const linked = linkAnnualMonthly('annual', v);
        setAnnual(linked.annual);
        setMonthly(linked.monthly);
    };

    const handleMonthlyChange = (v: string) => {
        const linked = linkAnnualMonthly('monthly', v);
        setAnnual(linked.annual);
        setMonthly(linked.monthly);
    };

    const isValid =
        !!activeTeamId &&
        !!budgetEntryId &&
        !!categoryId &&
        !!subcategoryId &&
        !assigneeConflict &&
        availableAssignees.includes(assignee) &&
        annual.trim() !== '' &&
        !isNaN(Number(annual)) &&
        Number(annual) >= 0;

    const onBack = () => router.push('/finances/budget-entries/all');

    React.useEffect(() => {
        if (!activeTeamId || !budgetEntryId) return;
        (async () => {
            setLoadingBoot(true);
            setError(null);
            try {
                const cats = await listCategories();
                setCategories(cats);

                const allEntries = await listBudgetEntries();
                setAllBudgetEntries(allEntries);

                const be = await getBudgetEntry(budgetEntryId);

                let entrySubcategory: SubcategoryDto | undefined;

                const subLists = await Promise.all(
                    cats.map(async (c) => {
                        const arr = await listSubcategoriesForCategory(c.id);
                        return [c.id, arr] as const;
                    })
                );

                for (const [, arr] of subLists) {
                    const found = arr.find((s) => s.id === be.subcategoryId);
                    if (found) {
                        entrySubcategory = found;
                        setSubcategories(arr);
                        setCategoryId(found.categoryId);
                        break;
                    }
                }

                if (!entrySubcategory) {
                    const flat = subLists.flatMap(([, arr]) => arr);
                    const found = flat.find((s) => s.id === be.subcategoryId);
                    if (found) {
                        entrySubcategory = found;
                        setCategoryId(found.categoryId);
                        const listForCat =
                            subLists.find(([cid]) => cid === found.categoryId)?.[1] ?? [];
                        setSubcategories(listForCat);
                    } else {
                        setSubcategories([]);
                    }
                }

                setOriginalSubcategoryId(be.subcategoryId);
                setSubcategoryId(be.subcategoryId);
                setAssignee(be.username ?? 'COMMON');
                setAnnual(String(be.expectedAnnualAmount));
                setMonthly(to2(be.expectedAnnualAmount / 12));
                setFrequency(be.frequency);
                setNotes(be.notes ?? '');
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : tr("Failed to load budget e");
                setError(message);
            } finally {
                setLoadingBoot(false);
            }
        })();
    }, [activeTeamId, budgetEntryId]);

    React.useEffect(() => {
        if (!activeTeamId || !categoryId) {
            setSubcategories([]);
            setSubcategoryId('');
            return;
        }
        (async () => {
            try {
                const subs = await listSubcategoriesForCategory(categoryId);
                setSubcategories(subs);
                if (!subs.some((s) => s.id === subcategoryId)) {
                    setSubcategoryId('');
                }
            } catch {
                setSubcategories([]);
                setSubcategoryId('');
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeamId, categoryId]);

    const selectableSubcategories = subcategories;

    React.useEffect(() => {
        if (!subcategoryId) return;
        if (!selectableSubcategories.some((s) => s.id === subcategoryId)) {
            setSubcategoryId('');
        }
    }, [subcategoryId, selectableSubcategories]);

    const onClear = () => setIsDirty(false);

    const onUpdate = async () => {
        if (!isValid || !activeTeamId) return;
        setLoading(true);
        setError(null);
        clearError();
        try {
            const payload = {
                subcategoryId,
                username: assignee === 'COMMON' ? null : assignee,
                expectedAnnualAmount: Number(annual),
                frequency,
                notes: notes.trim() || null,
            };
            await updateBudgetEntry(budgetEntryId, payload);
            await invalidateFinancesContext(queryClient, activeTeamId);
            router.push('/finances/budget-entries/all');
        } catch (e: unknown) {
            handleError(e);
        } finally {
            setLoading(false);
        }
    };

    const onDelete = async () => {
        if (!activeTeamId) return;
        setDeleting(true);
        clearError();
        try {
            await deleteBudgetEntry(budgetEntryId);
            await invalidateFinancesContext(queryClient, activeTeamId);
            setConfirmOpen(false);
            router.push('/finances/budget-entries/all');
        } catch (e: unknown) {
            handleError(e);
        } finally {
            setDeleting(false);
        }
    };

    const onSubcategoryChange = (nextId: string) => {
        setSubcategoryId(nextId);
        const sub = subcategories.find((s) => s.id === nextId);
        if (sub) setAssignee(defaultAssigneeForSubcategory(sub));
    };

    const onOpenDeleteDialog = () => {
        clearError();
        setConfirmOpen(true);
    };

    const onCloseDeleteDialog = () => {
        if (!deleting) setConfirmOpen(false);
    };

    const markDirty = () => setIsDirty(true);

    return {
        activeTeamId,
        loadingBoot,
        bootError: error,
        categories,
        subcategories,
        selectableSubcategories,
        members,
        memberMap,
        categoryId,
        setCategoryId,
        subcategoryId,
        assignee,
        setAssignee,
        annual,
        monthly,
        frequency,
        setFrequency,
        notes,
        setNotes,
        assigneeLocked,
        availableAssignees,
        assigneeConflict,
        frequencyLockedByTarget,
        siblingEntryCount,
        uiError,
        clearError,
        isValid,
        isDirty,
        loading,
        confirmOpen,
        deleting,
        markDirty,
        handleAnnualChange,
        handleMonthlyChange,
        onSubcategoryChange,
        onBack,
        onClear,
        onUpdate,
        onDelete,
        onOpenDeleteDialog,
        onCloseDeleteDialog,
    };
}
