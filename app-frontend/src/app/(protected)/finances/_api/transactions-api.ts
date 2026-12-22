import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type { TxBulkChanges, TxSubmitPayload } from '../transactions/_components/TxForm';
import type { TxRow } from '../transactions/_components/types';

export type TxKind = 'ongoing' | 'per-year' | 'one-off';

const txBase = `${API_BASE}/v1/finances/transactions`;

export async function listTransactions(
    kind: string,
    options?: { transactionDateFrom: string; transactionDateTo: string; signal?: AbortSignal },
): Promise<TxRow[]> {
    const query = options ? new URLSearchParams({
        transactionDateFrom: options.transactionDateFrom,
        transactionDateTo: options.transactionDateTo,
    }) : null;
    const url = query ? `${txBase}/${kind}?${query}` : `${txBase}/${kind}`;
    const data = await moduleFetch<TxRow[]>(url, { signal: options?.signal });
    return Array.isArray(data) ? data : [];
}

export async function listOngoingExpenses(
    filters: { categoryId: string; subcategoryId?: string },
    transactionDateFrom: string,
    transactionDateTo: string,
    signal?: AbortSignal,
): Promise<TxRow[]> {
    return listOngoingTransactions({ ...filters, type: 'EXPENSE' }, transactionDateFrom, transactionDateTo, signal);
}

export async function listOngoingTransactions(
    filters: { categoryId: string; subcategoryId?: string; type: NonNullable<TxRow['type']> },
    transactionDateFrom: string,
    transactionDateTo: string,
    signal?: AbortSignal,
): Promise<TxRow[]> {
    const params = new URLSearchParams({ categoryId: filters.categoryId, transactionDateFrom, transactionDateTo, type: filters.type });
    if (filters.subcategoryId) params.set('subcategoryId', filters.subcategoryId);
    const data = await moduleFetch<TxRow[]>(`${txBase}/ongoing?${params}`, { signal });
    return Array.isArray(data) ? data : [];
}

export async function listTransactionsForBudgetEntry(
    kind: TxKind,
    budgetEntryId: string,
    signal?: AbortSignal,
): Promise<TxRow[]> {
    const params = new URLSearchParams({ budgetEntryId });
    const data = await moduleFetch<TxRow[]>(`${txBase}/${kind}?${params}`, { signal });
    return Array.isArray(data) ? data : [];
}

export async function createTransaction(kind: TxKind, body: TxSubmitPayload): Promise<void> {
    const created = await moduleFetch<TxRow>(`${txBase}/${kind}`, { method: 'POST', body });
    // console.info('[TX_LATEST] POST created', {
    //     at: new Date().toISOString(),
    //     id: created?.id,
    //     transactionDate: created?.transactionDate,
    //     updatedAt: created?.updatedAt,
    //     note: created?.note,
    // });
    void created;
}

export async function updateTransaction(
    kind: TxKind,
    txId: string,
    body: Partial<TxSubmitPayload>
): Promise<void> {
    await moduleFetch<void>(`${txBase}/${kind}/${txId}`, {
        method: 'PUT',
        // The update API uses an empty string to clear the note and null to leave it alone.
        body: { ...body, note: body.note === null ? '' : body.note },
    });
}

export async function deleteTransaction(id: string): Promise<void> {
    await moduleFetch<void>(`${txBase}/${id}`, { method: 'DELETE' });
}

export async function bulkDeleteTransactions(kind: TxKind, ids: string[]): Promise<void> {
    await moduleFetch<void>(`${txBase}/${kind}/bulk-delete`, { method: 'POST', body: { ids } });
}

const destinationFrequencyByKind = {
    ongoing: 'ONGOING',
    'per-year': 'PER_YEAR',
    'one-off': 'ONE_OFF',
} as const;

export async function bulkEditTransactions(
    ids: string[],
    changes: TxBulkChanges,
    destinationKind?: TxKind,
): Promise<void> {
    await moduleFetch<void>(`${txBase}/bulk-edit`, {
        method: 'POST',
        body: {
            ids,
            changes,
            destinationFrequency: destinationKind && destinationFrequencyByKind[destinationKind],
        },
    });
}
