import type { TxListKind, TxRow } from '../_components/types';

export function transactionEditHref(kind: TxListKind, row: TxRow, returnTo?: string) {
    const params = new URLSearchParams({ id: row.id });
    if (row.categoryId) params.set('categoryId', row.categoryId);
    if (row.subcategoryId) params.set('subcategoryId', row.subcategoryId);
    if (row.budgetEntryId) params.set('budgetEntryId', row.budgetEntryId);
    if (row.username) params.set('username', row.username);
    if (row.amount != null) params.set('amount', String(row.amount));
    if (row.transactionDate) params.set('date', new Date(row.transactionDate).toISOString().slice(0, 10));
    if (row.note) params.set('note', row.note);
    if (returnTo) params.set('returnTo', returnTo);
    return `/finances/transactions/${kind}/update?${params}`;
}

export function transactionEditReturnHref(returnTo: string | null): string {
    return returnTo && /^\/finances\/transactions\/(ongoing|one-off|per-year|all)\/all(?:\?|$)/.test(returnTo)
        ? returnTo
        : '/';
}
