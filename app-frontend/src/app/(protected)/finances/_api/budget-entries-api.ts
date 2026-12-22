import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type { UpdateBudgetEntryPayload } from '@/lib/api/v1/finances/finances-types';

export type BudgetEntryDetail = {
    id: string;
    teamId: string;
    subcategoryId: string;
    username: string | null;
    expectedAnnualAmount: number;
    frequency: 'PER_YEAR' | 'ONGOING' | 'ONE_OFF';
    notes: string | null;
};

const budgetEntriesBase = `${API_BASE}/v1/finances/budget-entries`;

export async function listBudgetEntries(): Promise<BudgetEntryDetail[]> {
    return moduleFetch<BudgetEntryDetail[]>(budgetEntriesBase);
}

export async function getBudgetEntry(entryId: string): Promise<BudgetEntryDetail> {
    return moduleFetch<BudgetEntryDetail>(`${budgetEntriesBase}/${entryId}`);
}

export async function updateBudgetEntry(
    entryId: string,
    patch: UpdateBudgetEntryPayload
): Promise<void> {
    await moduleFetch<void>(`${budgetEntriesBase}/${entryId}`, { method: 'PUT', body: patch });
}

export async function deleteBudgetEntry(entryId: string): Promise<void> {
    await moduleFetch<void>(`${budgetEntriesBase}/${entryId}`, { method: 'DELETE' });
}
