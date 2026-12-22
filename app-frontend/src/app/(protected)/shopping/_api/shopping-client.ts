import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import { normalizeApiError } from '@/lib/errors/errorCore';
import {
    type ApiError,
    type CategoryDto,
    type CreateCategoryRequest,
    type CreateItemRequest,
    type CreateSubcategoryRequest,
    type ItemDto,
    type RenameRequest,
    type ShoppingTreeResponse,
    type SubcategoryDto,
    type UpdateItemRequest,
    type TeamId,
    type CategoryId,
    type SubcategoryId,
    type ItemId,
} from '../_types/shopping-types';


/* Tree */

export async function getShoppingTree(teamId: TeamId, opts?: { signal?: AbortSignal }) {
    const url = `${API_BASE}/v1/shopping/tree`;
    return moduleFetch<ShoppingTreeResponse>(url, { signal: opts?.signal });
}

/* Categories */

export async function createCategory(payload: CreateCategoryRequest) {
    const url = `${API_BASE}/v1/shopping/categories`;
    return moduleFetch<CategoryDto>(url, { method: 'POST', body: payload });
}

export async function renameCategory(categoryId: CategoryId, payload: RenameRequest, teamId: string) {
    const url = `${API_BASE}/v1/shopping/categories/${encodeURIComponent(categoryId)}`;
    return moduleFetch<CategoryDto>(url, { method: 'PATCH', body: payload });
}

export async function deleteCategory(categoryId: CategoryId, teamId: string ) {
    const url = `${API_BASE}/v1/shopping/categories/${encodeURIComponent(categoryId)}`;
    // 204 no content
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/* Subcategories */

export async function createSubcategory(payload: CreateSubcategoryRequest, teamId: string) {
    const url = `${API_BASE}/v1/shopping/subcategories`;
    return moduleFetch<SubcategoryDto>(url, { method: 'POST', body: payload });
}

export async function renameSubcategory(subcategoryId: SubcategoryId, payload: RenameRequest, teamId: string) {
    const url = `${API_BASE}/v1/shopping/subcategories/${encodeURIComponent(subcategoryId)}`;
    return moduleFetch<SubcategoryDto>(url, { method: 'PATCH', body: payload });
}

export async function deleteSubcategory(subcategoryId: SubcategoryId, teamId: string) {
    const url = `${API_BASE}/v1/shopping/subcategories/${encodeURIComponent(subcategoryId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/* Items */

export async function createItem(payload: CreateItemRequest, teamId: string) {
    const url = `${API_BASE}/v1/shopping/items`;
    return moduleFetch<ItemDto>(url, { method: 'POST', body: payload });
}

export async function updateItem(itemId: ItemId, payload: UpdateItemRequest, teamId: string) {
    const url = `${API_BASE}/v1/shopping/items/${encodeURIComponent(itemId)}`;
    return moduleFetch<ItemDto>(url, { method: 'PUT', body: payload });
}

export async function toggleItem(itemId: ItemId, teamId: string) {
    const url = `${API_BASE}/v1/shopping/items/${encodeURIComponent(itemId)}/toggle`;
    return moduleFetch<ItemDto>(url, { method: 'POST' });
}

export async function deleteItem(itemId: ItemId, teamId: string) {
    const url = `${API_BASE}/v1/shopping/items/${encodeURIComponent(itemId)}`;
    await moduleFetch<void>(url, { method: 'DELETE' });
}

/* Helpers */

/**
 * Wrap a client call and return `[data, error]` instead of throwing.
 * Useful in UI event handlers where you want to show toast on error.
 */
/** Bridge a {@link tryCall} error into {@link useShoppingError}'s `handleError` argument. */
export function shoppingApiErrorForHandler(err: ApiError, httpStatus = 0) {
    return {
        api: normalizeApiError(httpStatus, {
            code: err.code,
            message: err.message,
            fieldErrors: err.fieldErrors,
            meta: err.meta,
        }),
    };
}

export async function tryCall<T>(fn: Promise<T>): Promise<[T | null, ApiError | null]> {
    try {
        const data = await fn;
        return [data, null];
    } catch (e: any) {
        return [null, (e?.api as ApiError) ?? { code: 'unknown', message: e?.message ?? tr("Unknown error") }];
    }
}
