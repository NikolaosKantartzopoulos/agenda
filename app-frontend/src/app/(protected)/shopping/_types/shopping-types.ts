
/** Basic branded ids (UUIDs as strings) */
export type UUID = string;

export type TeamId = UUID;
export type CategoryId = UUID;
export type SubcategoryId = UUID;
export type ItemId = UUID;

/* API error */

export type Severity = 'info' | 'warning' | 'error';

export type ApiError = {
    code: string; // e.g. "category_not_found"
    message: string; // user-friendly message
    severity?: Severity;
    fieldErrors?: Record<string, string>;
    meta?: Record<string, unknown>;
};

/* Tree Response */

export type ItemBriefDto = {
    itemId: ItemId;
    displayName: string;
    emoji: string | null;
    isSelected: boolean;
    timesTouched: number;
};

export type SubcategoryWithItemsDto = {
    subcategoryId: SubcategoryId;
    displayName: string;
    items: ItemBriefDto[];
};

export type CategoryWithTreeDto = {
    categoryId: CategoryId;
    displayName: string;
    subcategories: SubcategoryWithItemsDto[];
};

/** Top-level response for GET /v1/shopping/tree */
export type ShoppingTreeResponse = CategoryWithTreeDto[];

/* CRUD DTOs */

// Categories
export type CreateCategoryRequest = {
    teamId: TeamId;
    displayName: string;
};

export type RenameRequest = {
    displayName: string;
};

export type CategoryDto = {
    categoryId: CategoryId;
    displayName: string;
};

// Subcategories
export type CreateSubcategoryRequest = {
    categoryId: CategoryId;
    displayName: string;
};

export type SubcategoryDto = {
    subcategoryId: SubcategoryId;
    categoryId: CategoryId;
    displayName: string;
};

// Items
export type CreateItemRequest = {
    subcategoryId: SubcategoryId;
    displayName: string;
    emoji?: string | null;
};

export type UpdateItemRequest = {
    subcategoryId: SubcategoryId;
    displayName: string;
    emoji?: string | null;
};

export type ItemDto = {
    itemId: ItemId;
    subcategoryId: SubcategoryId;
    displayName: string;
    emoji: string | null;
    isSelected: boolean;
    timesTouched: number;
};

/* Helpers */

export type WithLoading<T> = {
    data: T | null;
    loading: boolean;
    error: string | null;
};

/** Narrow type guard helpers */
export const isUUID = (v: unknown): v is UUID =>
    typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v as string);

export const isApiError = (x: any): x is ApiError =>
    x && typeof x === 'object' && typeof x.code === 'string' && typeof x.message === 'string';
