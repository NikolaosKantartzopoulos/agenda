'use client';

import { translate as tr } from '@/i18n/translate';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import type {
    CreateBudgetEntryPayload,
    CreateCategoryPayload,
    CreateSubcategoryPayload,
    FinancesContextResponse,
    UpdateBudgetEntryPayload,
    UpdateCategoryPayload,
    UpdateSubcategoryPayload,
} from './finances-types';

export type {
    CreateBudgetEntryPayload,
    CreateCategoryPayload,
    CreateSubcategoryPayload,
    UpdateBudgetEntryPayload,
    UpdateCategoryPayload,
    UpdateSubcategoryPayload,
} from './finances-types';


export const financesKeys = {
    all: ['finances'] as const,
    context: (teamId: string) => [...financesKeys.all, 'context', teamId] as const,
};

export async function getFinancesContext(teamId: string, signal?: AbortSignal): Promise<FinancesContextResponse> {
    if (!teamId) throw new Error(tr("Missing team ID"));
    const res = await apiFetch(`${API_BASE}/v1/finances/context`, {
        method: 'GET',
        signal,
        headers: { 'Content-Type': 'application/json' },
    });

    const r = res as Response;
    const ct = r.headers?.get?.('content-type') || '';
    if (r.status === 204 || !ct.includes('application/json')) {
        return { categories: [], subcategories: [], entries: [] };
    }
    return (await r.json()) as FinancesContextResponse;
}

export async function createCategory(teamId: string, payload: CreateCategoryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export async function updateCategory(teamId: string, categoryId: string, patch: UpdateCategoryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/categories/${categoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
}

export async function deleteCategory(teamId: string, categoryId: string) {
    await apiFetch(`${API_BASE}/v1/finances/categories/${categoryId}`, { method: 'DELETE' });
}

export async function createSubcategory(teamId: string, categoryId: string, payload: CreateSubcategoryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/categories/${categoryId}/subcategories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export async function updateSubcategory(teamId: string, subcategoryId: string, patch: UpdateSubcategoryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/subcategories/${subcategoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
}

export async function deleteSubcategory(teamId: string, subcategoryId: string, forceIfNoTransactions?: boolean) {
    const q = forceIfNoTransactions ? `?forceIfNoTransactions=true` : '';
    await apiFetch(`${API_BASE}/v1/finances/subcategories/${subcategoryId}${q}`, {
        method: 'DELETE',
    });
}

export async function createBudgetEntry(teamId: string, payload: CreateBudgetEntryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/budget-entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export async function updateBudgetEntry(teamId: string, entryId: string, patch: UpdateBudgetEntryPayload) {
    await apiFetch(`${API_BASE}/v1/finances/budget-entries/${entryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
    });
}

export async function deleteBudgetEntry(teamId: string, entryId: string) {
    await apiFetch(`${API_BASE}/v1/finances/budget-entries/${entryId}`, { method: 'DELETE' });
}
