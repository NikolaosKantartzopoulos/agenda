export type SortKey = 'amount' | 'note' | 'category' | 'subcategory' | 'user' | 'date' | 'type';
export type SortDir = 'asc' | 'desc';

export type TxListKind = 'ongoing' | 'per-year' | 'one-off';

export type TxRow = {
    id: string;
    transactionDate: string;
    amount: number;
    note?: string | null;
    categoryId?: string | null;
    subcategoryId?: string | null;
    budgetEntryId?: string | null;
    username?: string | null;
    type?: 'INCOME' | 'EXPENSE';
    updatedAt?: string;
    kind?: TxListKind;
    _searchHaystack?: string;
};

export type FiltersState = {
    dateFrom: string;
    dateTo: string;
    categoryId: string;
    subcategoryId: string;
    budgetEntryId: string;
    username: string;
    amountFrom: string;
    amountTo: string;
    type: '' | 'INCOME' | 'EXPENSE';
    q: string; // note search
};
