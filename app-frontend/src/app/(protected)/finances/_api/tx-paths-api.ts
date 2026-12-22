import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';

export type TxPathsKind = 'ongoing' | 'per-year' | 'one-off';

export type TxPathsResponse = {
    categories: Array<{ id: string; displayName: string }>;
    subcategoriesByCategory: Record<string, Array<{ id: string; displayName: string }>>;
    entriesBySubcategory: Record<string, Array<{ id: string; username: string | null }>>;
};

type RawPayload = {
    categories: Array<{
        id: string;
        displayName: string;
        subcategories: Array<{
            id: string;
            displayName: string;
            entries: Array<{ id: string; username: string | null }>;
        }>;
    }>;
};

export function normalizeTxPaths(raw: RawPayload): TxPathsResponse {
    const categories = raw.categories.map((c) => ({ id: c.id, displayName: c.displayName }));
    const subcategoriesByCategory: TxPathsResponse['subcategoriesByCategory'] = {};
    const entriesBySubcategory: TxPathsResponse['entriesBySubcategory'] = {};
    for (const category of raw.categories) {
        subcategoriesByCategory[category.id] = category.subcategories.map((s) => ({
            id: s.id,
            displayName: s.displayName,
        }));
        for (const subcategory of category.subcategories) {
            entriesBySubcategory[subcategory.id] = subcategory.entries.map((e) => ({
                id: e.id,
                username: e.username ?? null,
            }));
        }
    }
    return { categories, subcategoriesByCategory, entriesBySubcategory };
}

export const txPathsKeys = {
    all: ['finances', 'tx-paths'] as const,
    kind: (teamId: string, pathsKind: TxPathsKind) =>
        [...txPathsKeys.all, teamId, pathsKind] as const,
};

export async function getTxPaths(_teamId: string, pathsKind: TxPathsKind): Promise<TxPathsResponse> {
    const raw = await moduleFetch<RawPayload>(
        `${API_BASE}/v1/finances/transactions/${pathsKind}-paths`
    );
    return normalizeTxPaths(raw);
}
