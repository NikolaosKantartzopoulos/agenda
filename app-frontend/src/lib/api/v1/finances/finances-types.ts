
/* Utilities */
export type DecimalString = string & { readonly __brand: 'decimal' }; // BigDecimal serialized as string
export type CurrencyCode = 'EUR' | 'USD' | 'GBP' | (string & {});
export type HexColor = string; // e.g. "#AABBCC"

/* Enums */
export type EconomicTransactionType = 'INCOME' | 'EXPENSE';
export type BudgetEntryFrequency = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF';

/* GET /v1/finances/context */
export interface FinancesContextResponse {
    categories: FinancialCategoryContextDto[];
    subcategories: FinancialSubcategoryContextDto[];
    entries: FinancialBudgetEntryContextDto[];
}

/* Category */
export interface FinancialCategoryContextDto {
    categoryId: string;
    categoryDisplayName: string;

    categoryHexColor: HexColor | null;
    effectiveHexColor: HexColor | null;

    categoryTransactionType: EconomicTransactionType | null;
    categoryTransactionTypeDisplayName: string | null;

    /** Sum of absolute annual amounts for all entries in this category */
    absoluteCategoryTotalAmount: DecimalString;
    /** Sum of signed annual amounts for all entries in this category (INCOME +, EXPENSE -) */
    signedCategoryTotalAmount: DecimalString;
}

/* Subcategory */
export interface FinancialSubcategoryContextDto {
    // category context (flattened)
    categoryId: string;
    categoryDisplayName: string;
    categoryEffectiveHexColor: HexColor | null;
    categoryTransactionType: EconomicTransactionType | null;
    categoryTransactionTypeDisplayName: string | null;

    // subcategory
    subcategoryId: string;
    subcategoryDisplayName: string;
    subcategoryHexColor: HexColor | null;
    subcategoryEffectiveHexColor: HexColor | null;

    // optional “tied” user
    subcategoryTiedUsername?: string | null;
    subcategoryTiedUserHexColor?: HexColor | null;
    subcategoryTiedUserDisplayName?: string | null;

    /** All linked budget entry ids for this subcategory (one per assignee). */
    budgetEntryIds?: string[];
    budgetEntryCount?: number;

    /** Sum of absolute annual amounts for all entries in this subcategory */
    absoluteSubcategoryTotalAmount: DecimalString;
    /** Sum of signed annual amounts for all entries in this subcategory (INCOME +, EXPENSE -) */
    signedSubcategoryTotalAmount: DecimalString;
}

/* Entry */
export interface FinancialBudgetEntryContextDto {
    // category context (flattened)
    categoryId: string;
    categoryDisplayName: string;
    categoryEffectiveHexColor: HexColor | null;
    categoryTransactionType: EconomicTransactionType | null;
    categoryTransactionTypeDisplayName: string | null;

    // subcategory context (flattened)
    subcategoryId: string;
    subcategoryDisplayName: string;
    subcategoryHexColor: HexColor | null;
    subcategoryTiedUsername?: string | null;
    subcategoryEffectiveHexColor: HexColor | null;

    // entry
    entryId: string;
    entryDisplayName: string; // user display name or "Common"

    /** Absolute amounts (always positive) */
    expectedAbsoluteAnnualAmount: DecimalString;
    expectedAbsoluteMonthlyAmount: DecimalString;

    /** Signed amounts (INCOME positive, EXPENSE negative, after inversion) */
    expectedSignedAnnualAmount: DecimalString;
    expectedSignedMonthlyAmount: DecimalString;

    currencySymbol: string;
    currencyCode: CurrencyCode;

    /** Effective tx type from the parent category (INCOME | EXPENSE) */
    effectiveTransactionType: EconomicTransactionType | null;

    // tied user (if any)
    budgetEntryTiedUserUsername?: string | null;
    budgetEntryTiedUserHexColor?: HexColor | null;
    budgetEntryTiedUserDisplayName?: string | null;

    /** Effective color resolved for the entry (user → sub → category) */
    budgetEntryEffectiveHexColor: HexColor | null;

    notes?: string | null;
    frequency?: BudgetEntryFrequency | null;
}

/* Shared finances DTOs */
export interface CategoryDto {
    id: string;
    teamId: string;
    displayName: string;
    transactionType: EconomicTransactionType;
    hexColor: HexColor | null;
    createdAt: string;
    updatedAt: string;
}

export interface SubcategoryDto {
    id: string;
    teamId: string;
    categoryId: string;
    displayName: string;
    hexColor: HexColor | null;
    ownerUsername: string | null;
    effectiveColor: HexColor | null;
    createdAt: string;
    updatedAt: string;
}

export interface BudgetEntryDto {
    id: string;
    teamId: string;
    subcategoryId: string;
    username: string | null; // null => Common
    expectedAnnualAmount: number; // FE uses number for math
    frequency: BudgetEntryFrequency;
    notes: string | null;
}

/* API Payloads (CRUD) */
// Category
export interface CreateCategoryPayload {
    displayName: string;
    transactionType: EconomicTransactionType;
    hexColor?: HexColor | null;
}
export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;

// Subcategory
export interface CreateSubcategoryPayload {
    displayName: string;
    hexColor?: HexColor | null;
    userUsername?: string | null; // optional owner
}
export type UpdateSubcategoryPayload = Partial<CreateSubcategoryPayload> & {
    categoryId?: string; // allow moving if backend supports
};

// Budget Entry
export interface CreateBudgetEntryPayload {
    subcategoryId: string;
    username: string | null; // null => Common (team-level)
    expectedAnnualAmount: number;
    frequency: BudgetEntryFrequency;
    notes: string | null;
}
export type UpdateBudgetEntryPayload = Partial<CreateBudgetEntryPayload>;

/** Alias for CreateBudgetEntryPayload */
export type CreateBudgetPayload = CreateBudgetEntryPayload;

/* Compare & user analytics */
export interface CompareRow {
    budgetEntryId: string;
    categoryId: string;
    subcategoryId: string;
    username: string | null;
    categoryName: string;
    subcategoryName: string;
    expectedYearlyAccordingToBudget: number;
    projectedYearlyAccordingToBudget: number;
    projectedToExpectedRatio: number;
}

export interface UserSpendRow {
    username: string | null;
    categoryId: string;
    categoryName: string;
    subcategoryId: string;
    subcategoryName: string;
    amount: number;
}

export interface UserSpendReportResponse {
    startDateInclusive: string;
    endDateInclusive: string;
    months: number;
    rows: UserSpendRow[];
}

/* List / filter responses (if exposed separately from /context) */
export type ListCategoriesResponse = CategoryDto[];
export type ListSubcategoriesResponse = SubcategoryDto[];
export type ListBudgetEntriesResponse = BudgetEntryDto[];

export interface ListSubcategoriesQuery {
    /** repeatable: ?categoryIds=...&categoryIds=... */
    categoryIds?: string[];
}

/* Provider state shape (FinancesContext) */
export interface FinancesState {
    categories: CategoryDto[];
    subcategoriesByCat: Record<string, SubcategoryDto[]>;
    budgetEntries: BudgetEntryDto[];

    loadingCats: boolean;
    loadingSubs: boolean;
    loadingEntries: boolean;
    error?: string | null;

    // derived
    catById: Record<string, CategoryDto>;
    subcatById: Record<string, SubcategoryDto>;

    /** Tree of available (prototype) entries, grouped Category -> Subcategory -> Entries */
    treeOfAvailableEntries: () => Record<
        string,
        { category: CategoryDto; subcats: Record<string, { subcat: SubcategoryDto; entries: BudgetEntryDto[] }> }
    >;
    getFirstCategoryIdFromDisplayName: (displayName: string) => string | null;
    getFirstSubcategoryIdFromDisplayName: (displayName: string) => string | null;

    // loaders (compat): delegate to refreshContext()
    refreshAll: (force?: boolean) => Promise<void>;
    refreshCategories: (force?: boolean) => Promise<void>;
    refreshSubcategoriesForCats: (categoryIds?: string[], force?: boolean) => Promise<void>;
    refreshBudgetEntries: (force?: boolean) => Promise<void>;

    // invalidation helpers
    invalidateBudgetEntries: () => void;

    // mutations (optimistic where applicable)
    createCategory: (payload: {
        displayName: string;
        transactionType: EconomicTransactionType;
        hexColor?: string | null;
    }) => Promise<void>;
    createSubcategory: (
        categoryId: string,
        payload: { displayName: string; hexColor?: string | null; userUsername?: string | null }
    ) => Promise<void>;
    createBudgetEntry: (payload: CreateBudgetPayload) => Promise<void>;
    updateBudgetEntry: (id: string, patch: Partial<BudgetEntryDto>) => Promise<void>;
    deleteBudgetEntry: (id: string) => Promise<void>;
    updateCategory: (categoryId: string, patch: Partial<CategoryDto>) => Promise<void>;
    deleteCategory: (categoryId: string) => Promise<void>;
    updateSubcategory: (subcategoryId: string, categoryId: string, patch: Partial<SubcategoryDto>) => Promise<void>;
    deleteSubcategory: (
        subcategoryId: string,
        categoryId: string,
        opts?: { forceIfNoTransactions?: boolean }
    ) => Promise<void>;

    // manual refetch
    refreshContext: (force?: boolean) => Promise<void>;
}

/* Tiny helpers */
export const isUuid = (v: string | undefined | null): v is string =>
    !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

export const toNumberSafe = (v: number | string | null | undefined, fallback = 0): number => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
    if (typeof v === 'string') {
        const n = Number(v);
        return Number.isFinite(n) ? n : fallback;
    }
    return fallback;
};
