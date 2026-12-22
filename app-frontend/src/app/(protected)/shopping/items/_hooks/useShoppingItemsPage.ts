import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import useShoppingError from '@/hooks/useShoppingError';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { normalizeGreek } from '@/lib/ui/utilities';
import {
    deleteItem,
    getShoppingTree,
    shoppingApiErrorForHandler,
    tryCall,
    updateItem,
} from '../../_api/shopping-client';
import type {
    ApiError,
    CategoryId,
    ItemId,
    ShoppingTreeResponse,
    SubcategoryId,
} from '../../_types/shopping-types';
import { flattenTree, type FlatRow } from '../../_utils/shoppingTreeHelpers';

export function useShoppingItemsPage() {
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();

    const onApiError = (err: ApiError) => {
        handleError(shoppingApiErrorForHandler(err));
    };

    const pageSearchRef = usePageSearchInputRef();
    const searchRef = React.useRef<HTMLInputElement>(null);
    const setSearchInputRef = React.useCallback(
        (node: HTMLInputElement | null) => {
            pageSearchRef(node);
            searchRef.current = node;
        },
        [pageSearchRef]
    );

    const [tree, setTree] = React.useState<ShoppingTreeResponse>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const [q, setQ] = React.useState('');
    const nq = normalizeGreek(q);

    const [editing, setEditing] = React.useState<FlatRow | null>(null);
    const [name, setName] = React.useState('');
    const [emoji, setEmoji] = React.useState<string | null>(null);
    const [editCategoryId, setEditCategoryId] = React.useState<CategoryId | ''>('');
    const [editSubcategoryId, setEditSubcategoryId] = React.useState<SubcategoryId | ''>('');
    const [saving, setSaving] = React.useState(false);

    const load = React.useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setError(null);
        const [data, err] = await tryCall(getShoppingTree(activeTeamId));
        if (err) setError(err.message);
        if (data) setTree(data);
        setLoading(false);
    }, [activeTeamId]);

    React.useEffect(() => {
        void load();
    }, [load]);

    const rows = React.useMemo(() => {
        let r = flattenTree(tree);
        if (nq) {
            r = r.filter((x) => {
                const blob =
                    normalizeGreek(x.displayName) +
                    ' ' +
                    normalizeGreek(x.categoryName) +
                    ' ' +
                    normalizeGreek(x.subcategoryName) +
                    ' ' +
                    normalizeGreek(x.emoji ?? '');
                return blob.includes(nq);
            });
        }
        r.sort((a, b) => {
            const c = a.categoryName.localeCompare(b.categoryName, 'el');
            if (c) return c;
            const s = a.subcategoryName.localeCompare(b.subcategoryName, 'el');
            if (s) return s;
            return a.displayName.localeCompare(b.displayName, 'el');
        });
        return r;
    }, [tree, nq]);

    const editSubcategories = React.useMemo(
        () => tree.find((c) => c.categoryId === editCategoryId)?.subcategories ?? [],
        [tree, editCategoryId]
    );

    const onEditCategoryChange = (categoryId: CategoryId) => {
        setEditCategoryId(categoryId);
        const subs = tree.find((c) => c.categoryId === categoryId)?.subcategories ?? [];
        const keepCurrent =
            editing &&
            categoryId === editing.categoryId &&
            subs.some((s) => s.subcategoryId === editing.subcategoryId);
        setEditSubcategoryId(keepCurrent ? editing.subcategoryId : (subs[0]?.subcategoryId ?? ''));
    };

    const openEdit = (it: FlatRow) => {
        setEditing(it);
        setName(it.displayName);
        setEmoji(it.emoji ?? '');
        setEditCategoryId(it.categoryId);
        setEditSubcategoryId(it.subcategoryId);
    };

    const closeEdit = () => {
        setEditing(null);
        setName('');
        setEmoji(null);
        setEditCategoryId('');
        setEditSubcategoryId('');
    };

    const onSave = async () => {
        if (!editing || !activeTeamId || !editSubcategoryId) return;
        setSaving(true);
        const payload = {
            subcategoryId: editSubcategoryId,
            displayName: name.trim(),
            emoji: (emoji ?? '').trim() || null,
        };
        const [data, err] = await tryCall(updateItem(editing.itemId, payload, activeTeamId));
        setSaving(false);
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        const moved = data!.subcategoryId !== editing.subcategoryId;
        if (moved) {
            await load();
        } else {
            setTree((prev) =>
                prev.map((c) => ({
                    ...c,
                    subcategories: c.subcategories.map((s) => ({
                        ...s,
                        items: s.items.map((x) =>
                            x.itemId === editing.itemId
                                ? { ...x, displayName: data!.displayName, emoji: data!.emoji }
                                : x
                        ),
                    })),
                }))
            );
        }
        toast.success(moved ? tr("Item moved") : tr("Item updated"));
        closeEdit();
    };

    const [pendingDeleteId, setPendingDeleteId] = React.useState<ItemId | null>(null);
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const onDelete = (itemId: ItemId) => {
        setPendingDeleteId(itemId);
    };

    const cancelDelete = () => {
        if (!deleteLoading) setPendingDeleteId(null);
    };

    const confirmDelete = async () => {
        if (!activeTeamId || !pendingDeleteId) return;
        setDeleteLoading(true);
        const itemId = pendingDeleteId;
        const [, err] = await tryCall(deleteItem(itemId, activeTeamId));
        setDeleteLoading(false);
        if (err) {
            onApiError(err);
            return;
        }
        clearError();
        setTree((prev) =>
            prev.map((c) => ({
                ...c,
                subcategories: c.subcategories.map((s) => ({
                    ...s,
                    items: s.items.filter((x) => x.itemId !== itemId),
                })),
            }))
        );
        setPendingDeleteId(null);
        toast.success(tr("Item deleted"));
    };

    const clearSearch = () => {
        setQ('');
        requestAnimationFrame(() => searchRef.current?.focus());
    };

    const onSearchKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape' && q) {
            clearSearch();
        }
    };

    return {
        uiError,
        clearError,
        loading,
        error,
        load,
        q,
        setQ,
        setSearchInputRef,
        onSearchKeyDown,
        rows,
        openEdit,
        onDelete,
        pendingDeleteId,
        cancelDelete,
        confirmDelete,
        deleteLoading,
        tree,
        editing,
        name,
        setName,
        emoji,
        setEmoji,
        editCategoryId,
        editSubcategoryId,
        setEditSubcategoryId,
        onEditCategoryChange,
        editSubcategories,
        saving,
        closeEdit,
        onSave,
    };
}

export type UseShoppingItemsPageResult = ReturnType<typeof useShoppingItemsPage>;
