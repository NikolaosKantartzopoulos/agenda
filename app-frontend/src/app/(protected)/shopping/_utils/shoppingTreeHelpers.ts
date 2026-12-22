import type { CategoryWithTreeDto, ItemId, ShoppingTreeResponse, UUID } from '../_types/shopping-types';

export type FilterMode = 'inactive' | 'all' | 'selected';

export type FlatRow = {
    itemId: ItemId;
    displayName: string;
    emoji: string | null;
    isSelected: boolean;
    categoryId: UUID;
    categoryName: string;
    subcategoryId: UUID;
    subcategoryName: string;
};

export function flattenTree(tree: ShoppingTreeResponse): FlatRow[] {
    const rows: FlatRow[] = [];
    for (const c of tree) {
        for (const s of c.subcategories) {
            for (const it of s.items) {
                rows.push({
                    itemId: it.itemId,
                    displayName: it.displayName,
                    emoji: it.emoji ?? '',
                    isSelected: it.isSelected,
                    categoryId: c.categoryId,
                    categoryName: c.displayName,
                    subcategoryId: s.subcategoryId,
                    subcategoryName: s.displayName,
                });
            }
        }
    }
    return rows;
}

export function categoryHasVisibleItems(cat: CategoryWithTreeDto, filter: FilterMode): boolean {
    return cat.subcategories.some((s) =>
        s.items.some((it) =>
            filter === 'all' || (filter === 'selected' ? it.isSelected : !it.isSelected)
        )
    );
}
