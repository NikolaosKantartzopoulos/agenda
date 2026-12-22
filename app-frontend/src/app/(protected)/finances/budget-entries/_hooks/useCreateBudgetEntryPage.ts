'use client';

import * as React from 'react';
import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import useFinancesError from '@/app/(protected)/finances/_hooks/useFinancesError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import {
    availableAssigneesForSubcategory,
    canAddBudgetEntry,
    defaultAssigneeForSubcategory,
    entriesForSubcategory,
    isAssigneeLockedBySubcategory,
    subcategorySharedFrequency,
} from '@/app/(protected)/finances/_utils/budgetEntryRules';
import { linkAnnualMonthly, type TxFrequency } from '../_utils/budgetEntryFormHelpers';

export default function useCreateBudgetEntryPage() {
    const router = useRouter();
    const params = useSearchParams();
    const { activeTeamId, userContextData } = useMeContext();

    const {
        categories,
        subcategories,
        entries,
        loadingContext,
        error,
        refreshContext,
        createBudgetEntry,
    } = useFinances();

    const { uiError, clearError, handleError } = useFinancesError();

    const subcategoryFieldError = fieldErrorFor(uiError?.fieldErrors, 'subcategoryId');
    const amountFieldError = fieldErrorFor(uiError?.fieldErrors, 'expectedAnnualAmount');
    const frequencyFieldError = fieldErrorFor(uiError?.fieldErrors, 'frequency');
    const hasInlineFieldErrors = !!(subcategoryFieldError || amountFieldError || frequencyFieldError);

    const [categoryId, setCategoryId] = useState('');
    const [subcategoryId, setSubcategoryId] = useState('');
    const [assignee, setAssignee] = useState<string>('COMMON');
    const [annual, setAnnual] = useState('');
    const [monthly, setMonthly] = useState('');
    const [frequency, setFrequency] = useState<TxFrequency>('ONGOING');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [isDirty, setIsDirty] = useState(false);

    const initialCategoryId = useMemo(() => params.get('categoryId') ?? '', [params]);
    const initialSubcategoryId = useMemo(() => params.get('subcategoryId') ?? '', [params]);

    const lastTeamRef = React.useRef<string | null>(null);
    useEffect(() => {
        if (!activeTeamId) return;
        if (lastTeamRef.current === activeTeamId) return;
        lastTeamRef.current = activeTeamId;
        void refreshContext();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTeamId]);

    const subsByCat = useMemo(() => {
        const byCat: Record<string, typeof subcategories> = {};
        for (const sub of subcategories) {
            const cid = sub.categoryId;
            if (!cid) continue;
            if (!byCat[cid]) byCat[cid] = [];
            byCat[cid].push(sub);
        }
        const collator = new Intl.Collator(undefined);
        Object.values(byCat).forEach((list) =>
            list.sort((a, b) => collator.compare(a.subcategoryDisplayName, b.subcategoryDisplayName))
        );
        return byCat;
    }, [subcategories]);

    const sortedCats = useMemo(() => {
        const copy = [...categories];
        const collator = new Intl.Collator(undefined);
        copy.sort((a, b) => collator.compare(a.categoryDisplayName, b.categoryDisplayName));
        return copy;
    }, [categories]);

    useEffect(() => {
        if (!categories.length && !subcategories.length) return;
        if (initialCategoryId) setCategoryId((prev) => prev || initialCategoryId);
        if (initialSubcategoryId) setSubcategoryId((prev) => prev || initialSubcategoryId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categories.length, subcategories.length]);

    useEffect(() => {
        if (!categoryId && categories.length === 1) {
            setCategoryId(categories[0].categoryId);
        }
    }, [categories, categoryId]);

    const members = userContextData?.currentTeam?.teamMembers ?? [];

    useEffect(() => {
        if (!categoryId) {
            setSubcategoryId('');
            return;
        }
        const subs = subsByCat[categoryId] ?? [];
        if (subcategoryId && !subs.some((s) => s.subcategoryId === subcategoryId)) {
            setSubcategoryId('');
        }
        if (!subcategoryId && initialSubcategoryId && subs.some((s) => s.subcategoryId === initialSubcategoryId)) {
            setSubcategoryId(initialSubcategoryId);
        }
        const available = subs.filter((s) =>
            canAddBudgetEntry(s, entriesForSubcategory(s.subcategoryId, entries), members)
        );
        if (!subcategoryId && available.length === 1) {
            setSubcategoryId(available[0].subcategoryId);
        }
        if (subcategoryId) {
            const sel = subs.find((s) => s.subcategoryId === subcategoryId);
            if (sel) {
                const allowed = availableAssigneesForSubcategory(
                    sel,
                    entriesForSubcategory(subcategoryId, entries),
                    members
                );
                if (allowed.length && !allowed.includes(assignee)) {
                    setAssignee(allowed[0]);
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryId, subsByCat, entries, members]);

    const selectedSub = useMemo(
        () => subcategories.find((s) => s.subcategoryId === subcategoryId) ?? null,
        [subcategories, subcategoryId]
    );

    const selectedSubEntries = useMemo(
        () => (subcategoryId ? entriesForSubcategory(subcategoryId, entries) : []),
        [subcategoryId, entries]
    );

    const availableAssignees = useMemo(
        () =>
            selectedSub
                ? availableAssigneesForSubcategory(selectedSub, selectedSubEntries, members)
                : [],
        [selectedSub, selectedSubEntries, members]
    );

    const canAddToSelectedSub = selectedSub != null && availableAssignees.length > 0;
    const assigneeLocked = isAssigneeLockedBySubcategory(selectedSub);

    const sharedFrequency = useMemo(
        () => (subcategoryId ? subcategorySharedFrequency(subcategoryId, entries) : null),
        [subcategoryId, entries]
    );
    const frequencyLocked = sharedFrequency != null;

    useEffect(() => {
        if (sharedFrequency) setFrequency(sharedFrequency);
    }, [sharedFrequency]);

    const subcatsForCurrent = useMemo(
        () =>
            (subsByCat[categoryId] ?? []).filter((s) =>
                canAddBudgetEntry(s, entriesForSubcategory(s.subcategoryId, entries), members)
            ),
        [subsByCat, categoryId, entries, members]
    );

    const categorySelectRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        categorySelectRef.current?.querySelector('button')?.focus?.();
    }, []);

    const memberMap = useMemo(() => {
        const map: Record<string, { name: string; color: string | null }> = {};
        for (const m of members) {
            if (!m?.username) continue;
            map[m.username] = {
                name: m.displayName ?? m.username,
                color: m.primaryColorHex ?? null,
            };
        }
        return map;
    }, [members]);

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

    const annualNum = Number(annual);
    const amountError = annual !== '' && (isNaN(annualNum) || annualNum < 0);
    const isValid =
        !!activeTeamId &&
        !!categoryId &&
        !!subcategoryId &&
        canAddToSelectedSub &&
        availableAssignees.includes(assignee) &&
        annual.trim() !== '' &&
        !isNaN(Number(annual)) &&
        Number(annual) >= 0;

    const onBack = () => router.push('/finances/budget-entries/all');

    const onClear = () => {
        setCategoryId('');
        setSubcategoryId('');
        setAssignee('COMMON');
        setAnnual('');
        setMonthly('');
        setFrequency('ONGOING');
        setNotes('');
        setIsDirty(false);
        clearError();
    };

    const onCreate = useCallback(async () => {
        if (!isValid || !activeTeamId) return;
        setLoading(true);
        clearError();
        try {
            await createBudgetEntry({
                subcategoryId,
                username: assignee === 'COMMON' ? null : assignee,
                expectedAnnualAmount: Number(annual),
                frequency,
                notes: notes.trim() || null,
            });
            router.push('/finances/budget-entries/all');
        } catch (e: unknown) {
            handleError(e);
        } finally {
            setLoading(false);
        }
    }, [
        isValid,
        activeTeamId,
        createBudgetEntry,
        subcategoryId,
        assignee,
        annual,
        frequency,
        notes,
        router,
        clearError,
        handleError,
    ]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onBack();
            if (e.key === 'Enter' && isValid && !loading) onCreate();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isValid, loading, onCreate]);

    const markDirty = () => {
        setIsDirty(true);
        if (uiError) clearError();
    };

    const onSubcategoryChange = (nextId: string) => {
        setSubcategoryId(nextId);
        const sub = (subsByCat[categoryId] ?? []).find((x) => x.subcategoryId === nextId);
        if (sub) {
            const allowed = availableAssigneesForSubcategory(
                sub,
                entriesForSubcategory(nextId, entries),
                members
            );
            setAssignee(allowed[0] ?? defaultAssigneeForSubcategory(sub));
        }
    };

    return {
        activeTeamId,
        loadingContext,
        contextError: error,
        categories,
        sortedCats,
        subsByCat,
        subcatsForCurrent,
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
        categorySelectRef,
        assigneeLocked,
        availableAssignees,
        canAddToSelectedSub,
        frequencyLocked,
        subcategoryFieldError,
        amountFieldError,
        frequencyFieldError,
        hasInlineFieldErrors,
        uiError,
        clearError,
        amountError,
        isValid,
        isDirty,
        loading,
        markDirty,
        handleAnnualChange,
        handleMonthlyChange,
        onSubcategoryChange,
        onBack,
        onClear,
        onCreate,
    };
}
