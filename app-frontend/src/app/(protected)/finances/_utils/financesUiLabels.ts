import { translate as tr } from '@/i18n/translate';
export const financesPageCopy = {
    categories: {
        get title() { return tr("Categories"); },
        get subtitle() { return tr("Top-level groups for income and expenses."); },
        get empty() { return tr("No categories yet. Create one to start organizing your budget."); },
    },
    categoryDetail: {
        get subcategoriesTitle() { return tr("Subcategories"); },
        get subcategoriesHint() { return tr("One budget entry per subcategory — tied to a person or Common."); },
        get emptySubs() { return tr("No subcategories yet."); },
    },
    subcategories: {
        get title() { return tr("Subcategories"); },
        get subtitle() { return tr("Browse and manage subcategories grouped by category."); },
    },
    budgetEntries: {
        get title() { return tr("Budget entries"); },
        get subtitle() { return tr("Expected amounts per subcategory, grouped by category."); },
        get empty() { return tr("No budget entries yet."); },
        get emptyCategory() { return tr("No entries in this category."); },
    },
} as const;
