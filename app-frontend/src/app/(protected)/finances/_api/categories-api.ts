import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';

export type CategoryListItem = {
    id: string;
    displayName: string;
    transactionType: 'INCOME' | 'EXPENSE';
    hexColor: string | null;
};

export type SubcategoryListItem = {
    id: string;
    categoryId: string;
    displayName: string;
    hexColor: string | null;
    ownerUsername?: string | null;
    effectiveColor?: string | null;
};

const categoriesBase = `${API_BASE}/v1/finances/categories`;

export async function listCategories(): Promise<CategoryListItem[]> {
    return moduleFetch<CategoryListItem[]>(categoriesBase);
}

export async function listSubcategoriesForCategory(categoryId: string): Promise<SubcategoryListItem[]> {
    return moduleFetch<SubcategoryListItem[]>(`${categoriesBase}/${categoryId}/subcategories`);
}
