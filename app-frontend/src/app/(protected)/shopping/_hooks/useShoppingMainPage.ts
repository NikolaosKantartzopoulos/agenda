import * as React from 'react';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import { translate as tr } from '@/i18n/translate';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import useShoppingError from '@/hooks/useShoppingError';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { normalizeGreek } from '@/lib/ui/utilities';
import {
    getShoppingTree,
    shoppingApiErrorForHandler,
    toggleItem,
    tryCall,
    updateItem,
} from '../_api/shopping-client';
import type { ApiError, ItemId, ShoppingTreeResponse, TeamId } from '../_types/shopping-types';
import {
    flattenTree,
    type FilterMode,
    type FlatRow,
} from '../_utils/shoppingTreeHelpers';
import { PREF_KEYS } from '@/lib/prefs/keys';
import {
    useStoredBooleanPreference,
    useStoredEnumPreference,
} from '@/lib/prefs/useStoredPreference';

const FILTER_MODES = ['inactive', 'all', 'selected'] as const;

export function useShoppingMainPage() {
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();
    const { uiError: editError, clearError: clearEditError, handleError: handleEditError } = useShoppingError();

    const onApiError = (err: ApiError) => {
        handleError(shoppingApiErrorForHandler(err));
    };

    const [tree, setTree] = React.useState<ShoppingTreeResponse>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [editDraft, setEditDraft] = React.useState<{
        row: FlatRow;
        teamId: TeamId;
        name: string;
        emoji: string;
    } | null>(null);
    const [savingEdit, setSavingEdit] = React.useState(false);

    const [filter, setFilter] = useStoredEnumPreference<FilterMode>(
        PREF_KEYS.shoppingMainFilter,
        'all',
        FILTER_MODES,
    );
    const [query, setQuery] = React.useState('');
    const [flatMode, setFlatMode] = useStoredBooleanPreference(
        PREF_KEYS.shoppingMainFlatMode,
        false,
    );
    const searchInputRef = React.useRef<HTMLInputElement>(null);
    const registerSearchInput = usePageSearchInputRef();
    const pageSearchRef = React.useCallback((node: HTMLInputElement | null) => {
        searchInputRef.current = node;
        registerSearchInput(node);
    }, [registerSearchInput]);
    const normQuery = normalizeGreek(query);
    const isSearching = Boolean(normQuery);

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

    const counts = React.useMemo(() => {
        const rows = flattenTree(tree);
        const total = rows.length;
        const selected = rows.filter((r) => r.isSelected).length;
        const inactive = total - selected;
        return { total, selected, inactive };
    }, [tree]);

    const onToggle = async (itemId: ItemId) => {
        if (isSearching) {
            setQuery('');
            searchInputRef.current?.focus();
        }

        setTree((prev) =>
            prev.map((c) => ({
                ...c,
                subcategories: c.subcategories.map((s) => ({
                    ...s,
                    items: s.items.map((it) =>
                        it.itemId === itemId ? { ...it, isSelected: !it.isSelected } : it
                    ),
                })),
            }))
        );
        const [data, err] = await tryCall(toggleItem(itemId, activeTeamId!));
        if (err) {
            setTree((prev) =>
                prev.map((c) => ({
                    ...c,
                    subcategories: c.subcategories.map((s) => ({
                        ...s,
                        items: s.items.map((it) =>
                            it.itemId === itemId ? { ...it, isSelected: !it.isSelected } : it
                        ),
                    })),
                }))
            );
            onApiError(err);
            return;
        }
        clearError();
        setTree((prev) =>
            prev.map((c) => ({
                ...c,
                subcategories: c.subcategories.map((s) => ({
                    ...s,
                    items: s.items.map((it) =>
                        it.itemId === itemId ? { ...it, isSelected: data!.isSelected } : it
                    ),
                })),
            }))
        );
    };

    const flat = React.useMemo(() => flattenTree(tree), [tree]);
    const editing = editDraft?.teamId === activeTeamId ? editDraft : null;

    const onEdit = (itemId: ItemId) => {
        const row = flat.find((item) => item.itemId === itemId);
        if (!row || !activeTeamId || savingEdit) return;

        clearEditError();
        setEditDraft({ row, teamId: activeTeamId, name: row.displayName, emoji: row.emoji ?? '' });
    };

    const saveEdit = async () => {
        if (!editing || savingEdit || !editing.name.trim()) return;

        setSavingEdit(true);
        clearEditError();
        const { row, teamId, name, emoji } = editing;
        const [item, err] = await tryCall(updateItem(row.itemId, {
            subcategoryId: row.subcategoryId,
            displayName: name.trim(),
            emoji: emoji.trim() || null,
        }, teamId));
        setSavingEdit(false);
        if (err) {
            handleEditError(shoppingApiErrorForHandler(err));
            return;
        }
        if (!item) return;

        setTree((prev) => prev.map((category) => ({
            ...category,
            subcategories: category.subcategories.map((subcategory) => ({
                ...subcategory,
                items: subcategory.items.map((entry) => entry.itemId === item.itemId
                    ? { ...entry, displayName: item.displayName, emoji: item.emoji }
                    : entry
                ),
            })),
        })));
        setEditDraft(null);
        toast.success(tr("Item updated"));
    };
    const editFieldError = fieldErrorFor(editError?.fieldErrors, 'displayName');

    const flatForView = React.useMemo(() => {
        let list: FlatRow[] = flat;

        if (filter === 'selected') list = list.filter((r) => r.isSelected);
        if (filter === 'inactive') list = list.filter((r) => !r.isSelected);

        if (!flatMode && !normQuery) return list;

        return list
            .map((row) => ({
                row,
                name: normalizeGreek(row.displayName),
            }))
            .filter(({ name }) => name.includes(normQuery))
            .sort((a, b) => {
                const prefixOrder = Number(b.name.startsWith(normQuery)) - Number(a.name.startsWith(normQuery));
                return prefixOrder || a.name.localeCompare(b.name, 'el');
            })
            .map(({ row }) => row);
    }, [flat, filter, normQuery, flatMode]);

    const onSearchKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (!isSearching || event.defaultPrevented) return;

        const searchInput = searchInputRef.current;
        if (!searchInput) return;

        if (event.key === 'Enter' && event.target === searchInput) {
            const firstRow = flatForView[0];
            if (!firstRow || event.nativeEvent.isComposing || event.repeat) return;

            event.preventDefault();
            if (firstRow.isSelected) {
                setQuery('');
            } else {
                void onToggle(firstRow.itemId);
            }
            return;
        }

        if (event.key !== 'Tab') return;

        const firstResult = event.currentTarget.querySelector<HTMLElement>(
            '[data-shopping-search-results] [aria-pressed]'
        );
        if (!firstResult) return;

        if (!event.shiftKey && event.target === searchInput) {
            event.preventDefault();
            firstResult.focus();
        } else if (event.shiftKey && event.target === firstResult) {
            event.preventDefault();
            searchInput.focus();
        }
    };

    return {
        uiError,
        clearError,
        tree,
        loading,
        error,
        filter,
        setFilter,
        query,
        setQuery,
        pageSearchRef,
        flatMode,
        setFlatMode,
        counts,
        onToggle,
        onEdit,
        itemEditor: {
            open: !!editing,
            name: editing?.name ?? '',
            emoji: editing?.emoji ?? '',
            saving: savingEdit,
            fieldError: editFieldError,
            errorMessage: editError && !editFieldError ? editError.description || editError.title : undefined,
            setName: (name: string) => {
                if (editFieldError) clearEditError();
                setEditDraft((draft) => draft && { ...draft, name });
            },
            setEmoji: (emoji: string) => setEditDraft((draft) => draft && { ...draft, emoji }),
            onClose: () => setEditDraft(null),
            onSave: saveEdit,
        },
        onSearchKeyDown,
        flatForView,
        isSearching,
    };
}

export type UseShoppingMainPageResult = ReturnType<typeof useShoppingMainPage>;
