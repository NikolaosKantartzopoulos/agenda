export type YearlyBudgetComputedEntry = {
    id: string;
    lineId: string;
    name: string;
    amountPlanned: number;
};

export type YearlyBudgetComputedSubcategory = {
    id: string;
    name: string;
    abs: number;
    signed: number;
    entries: YearlyBudgetComputedEntry[];
};

export type YearlyBudgetComputedCategory = {
    id: string;
    name: string;
    tx: 'INCOME' | 'EXPENSE';
    abs: number;
    signed: number;
    subList: YearlyBudgetComputedSubcategory[];
};

export type YearlyBudgetAddRow = {
    entryId: string;
    subcategoryId: string;
    subcategoryName: string;
    categoryId: string;
    categoryName: string;
    defaultAmount: number;
};
