import type { TxListKind, TxRow } from '../_components/types';
import { toTxDateInput } from './txDateRange';

export function transactionDuplicateHref(kind: TxListKind, row: TxRow): string {
    const params = new URLSearchParams({ duplicate: '1', amount: String(row.amount) });
    if (row.categoryId) params.set('catId', row.categoryId);
    if (row.subcategoryId) params.set('subId', row.subcategoryId);
    if (row.budgetEntryId) params.set('entryId', row.budgetEntryId);
    if (row.note) params.set('note', row.note);
    const date = toTxDateInput(row.transactionDate);
    if (date) params.set('date', date);

    return `/finances/transactions/${kind}/create?${params}`;
}
