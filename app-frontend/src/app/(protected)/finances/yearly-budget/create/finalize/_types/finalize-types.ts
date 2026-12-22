export type Tx = 'INCOME' | 'EXPENSE';
export type Freq = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null | undefined;

export type SelectionStorageNew = {
    year: number;
    included: Array<{
        entryId: string;
        categoryId: string;
        subcategoryId: string;
        signedAnnualAmount: number;
        absoluteAnnualAmount: number;
        currencyCode: string;
        frequency: Freq;
    }>;
    categoryLines?: Array<{
        categoryId: string;
        categoryName: string;
        transactionType: Tx | null;
        signedTotal: number;
    }>;
    grandTotal?: number;
};

export type SelectionStorageOld = {
    year: number;
    included: Array<{
        prototypeBudgetEntryId: string;
        amount: number;
        subcategoryId: string;
        categoryId: string;
    }>;
    categoryLines?: Array<{
        categoryId: string;
        categoryName: string;
        transactionType: Tx;
        signedTotal: number;
    }>;
};

export type EditableEntry = {
    entryId: string;
    categoryId: string;
    subcategoryId: string;
    amount: number;
    username?: string | null;
    notes?: string | null;
};

export type GroupedCategory = {
    categoryName: string;
    transactionType: Tx | null;
    hexColor?: string | null;
    subcats: Record<string, { subName: string; items: EditableEntry[] }>;
};
