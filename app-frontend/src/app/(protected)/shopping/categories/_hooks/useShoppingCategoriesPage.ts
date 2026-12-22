import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import useShoppingError from '@/hooks/useShoppingError';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { normalizeGreek } from '@/lib/ui/utilities';
import {
    createCategory,
    createSubcategory,
    deleteCategory,
    deleteSubcategory,
    getShoppingTree,
    renameCategory,
    renameSubcategory,
    shoppingApiErrorForHandler,
    tryCall,
} from '../../_api/shopping-client';
import type {
    ApiError,
    CategoryId,
    CategoryWithTreeDto,
    ShoppingTreeResponse,
    SubcategoryId,
    SubcategoryWithItemsDto,
} from '../../_types/shopping-types';

export function useShoppingCategoriesPage() {
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();

    const onApiError = (err: ApiError) => {
        handleError(shoppingApiErrorForHandler(err));
    };

    const [tree, setTree] = React.useState<ShoppingTreeResponse>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const [catQuery, setCatQuery] = React.useState('');
    const pageSearchRef = usePageSearchInputRef();
    const [subQuery, setSubQuery] = React.useState('');
    const normCatQuery = normalizeGreek(catQuery);
    const normSubQuery = normalizeGreek(subQuery);

    const [selectedCatId, setSelectedCatId] = React.useState<CategoryId | null>(null);

    const [editingCatId, setEditingCatId] = React.useState<CategoryId | null>(null);
    const [catEditName, setCatEditName] = React.useState('');

    const [editingSubId, setEditingSubId] = React.useState<SubcategoryId | null>(null);
    const [subEditName, setSubEditName] = React.useState('');

    const [newCatName, setNewCatName] = React.useState('');
    const [newSubName, setNewSubName] = React.useState('');

    const [deleteCatId, setDeleteCatId] = React.useState<CategoryId | null>(null);
    const [deleteSubId, setDeleteSubId] = React.useState<SubcategoryId | null>(null);

    const load = React.useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setError(null);
        const [data, err] = await tryCall(getShoppingTree(activeTeamId));
        if (err) setError(err.message);
        if (data) {
            setTree(data);
            if (data.length > 0) {
                setSelectedCatId((prev) =>
                    prev && data.some((c) => c.categoryId === prev) ? prev : data[0].categoryId
                );
            } else {
                setSelectedCatId(null);
            }
        }
        setLoading(false);
    }, [activeTeamId]);

    React.useEffect(() => {
        void load();
    }, [load]);

    const selectedCat = tree.find((c) => c.categoryId === selectedCatId) || null;

    const filteredCats = React.useMemo(() => {
        if (!normCatQuery) return tree;
        return tree.filter((c) => normalizeGreek(c.displayName).includes(normCatQuery));
    }, [tree, normCatQuery]);

    const filteredSubs = React.useMemo(() => {
        const subs = selectedCat?.subcategories ?? [];
        if (!normSubQuery) return subs;
        return subs.filter((s) => normalizeGreek(s.displayName).includes(normSubQuery));
    }, [selectedCat, normSubQuery]);

    const submitCreateCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeamId) return toast.error(tr("No active team"));
        const name = newCatName.trim();
        if (!name) return toast.error(tr("Enter a category name"));
        const [created, err] = await tryCall(
            createCategory({ teamId: activeTeamId, displayName: name })
        );
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Created “{0}”", [created!.displayName]));
        setNewCatName('');
        await load();
        setSelectedCatId(created!.categoryId);
    };

    const startEditCategory = (c: CategoryWithTreeDto) => {
        setEditingCatId(c.categoryId);
        setCatEditName(c.displayName);
    };

    const cancelEditCategory = () => {
        setEditingCatId(null);
        setCatEditName('');
    };

    const saveEditCategory = async () => {
        if (!editingCatId) return;
        const name = catEditName.trim();
        if (!name) return toast.error(tr("Name is required"));
        const [updated, err] = await tryCall(
            renameCategory(editingCatId, { displayName: name }, activeTeamId!)
        );
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Category updated"));
        setEditingCatId(null);
        setCatEditName('');
        await load();
        setSelectedCatId(updated!.categoryId);
    };

    const deleteCategoryNow = async () => {
        if (!deleteCatId) return;
        const [, err] = await tryCall(deleteCategory(deleteCatId, activeTeamId!));
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Category deleted"));
        setDeleteCatId(null);
        await load();
    };

    const submitCreateSub = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCat) return toast.error(tr("Select a category first"));
        const name = newSubName.trim();
        if (!name) return toast.error(tr("Enter a subcategory name"));
        const [created, err] = await tryCall(
            createSubcategory({ categoryId: selectedCat.categoryId, displayName: name }, activeTeamId!)
        );
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Created “{0}”", [created!.displayName]));
        setNewSubName('');
        await load();
        setSelectedCatId(selectedCat.categoryId);
    };

    const startEditSub = (s: SubcategoryWithItemsDto) => {
        setEditingSubId(s.subcategoryId);
        setSubEditName(s.displayName);
    };

    const cancelEditSub = () => {
        setEditingSubId(null);
        setSubEditName('');
    };

    const saveEditSub = async () => {
        if (!editingSubId) return;
        const name = subEditName.trim();
        if (!name) return toast.error(tr("Name is required"));
        const [, err] = await tryCall(
            renameSubcategory(editingSubId, { displayName: name }, activeTeamId!)
        );
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Subcategory updated"));
        setEditingSubId(null);
        setSubEditName('');
        await load();
    };

    const deleteSubNow = async () => {
        if (!deleteSubId) return;
        const [, err] = await tryCall(deleteSubcategory(deleteSubId, activeTeamId!));
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        toast.success(tr("Subcategory deleted"));
        setDeleteSubId(null);
        await load();
    };

    return {
        uiError,
        clearError,
        loading,
        error,
        pageSearchRef,
        catQuery,
        setCatQuery,
        subQuery,
        setSubQuery,
        selectedCatId,
        setSelectedCatId,
        editingCatId,
        catEditName,
        setCatEditName,
        editingSubId,
        subEditName,
        setSubEditName,
        newCatName,
        setNewCatName,
        newSubName,
        setNewSubName,
        deleteCatId,
        setDeleteCatId,
        deleteSubId,
        setDeleteSubId,
        selectedCat,
        filteredCats,
        filteredSubs,
        submitCreateCategory,
        startEditCategory,
        cancelEditCategory,
        saveEditCategory,
        deleteCategoryNow,
        submitCreateSub,
        startEditSub,
        cancelEditSub,
        saveEditSub,
        deleteSubNow,
    };
}

export type UseShoppingCategoriesPageResult = ReturnType<typeof useShoppingCategoriesPage>;
