import type { YearBudgetView } from '../../../_types/yearly-budget-types';

type SourceEntry = { expectedAbsoluteAnnualAmount: string | number; entryDisplayName?: string };
export type YearlyBudgetFillUpdate = { entryId: string; lineId: string; amount: number };

export type YearlyBudgetFillChange = YearlyBudgetFillUpdate & {
    currentAmount: number;
    categoryName: string;
    subcategoryName: string;
    entryName: string;
};

export function buildYearlyBudgetFillPlan(
    tree: YearBudgetView | null,
    source: Record<string, SourceEntry | undefined>,
) {
    const updates: YearlyBudgetFillChange[] = [];
    let skipped = 0;
    let matched = 0;
    for (const category of Object.values(tree?.categories ?? {})) {
        for (const subcategory of Object.values(category.subcategories)) {
            for (const entry of Object.values(subcategory.entries)) {
                const raw = source[entry.id]?.expectedAbsoluteAnnualAmount;
                const amount = typeof raw === 'string' && !raw.trim() ? NaN : Number(raw ?? NaN);
                if (!entry.lineId || !Number.isFinite(amount) || amount < 0) {
                    skipped++;
                    continue;
                }
                matched++;
                const rounded = Math.round(amount * 100) / 100;
                if (Math.round(Number(entry.amountPlanned) * 100) !== Math.round(rounded * 100)) {
                    updates.push({
                        entryId: entry.id,
                        lineId: entry.lineId,
                        amount: rounded,
                        currentAmount: Number(entry.amountPlanned),
                        categoryName: category.name,
                        subcategoryName: subcategory.name,
                        entryName: source[entry.id]?.entryDisplayName ?? entry.name,
                    });
                }
            }
        }
    }
    return { updates, matched, skipped };
}

/** Preserve successful writes after a partial failure; failed lines can be retried. */
export function applyYearlyBudgetFill(
    tree: YearBudgetView,
    updates: YearlyBudgetFillUpdate[],
): YearBudgetView {
    const amounts = new Map(updates.map((update) => [update.lineId, update.amount]));
    return {
        ...tree,
        categories: Object.fromEntries(
            Object.entries(tree.categories).map(([catId, category]) => [
                catId,
                {
                    ...category,
                    subcategories: Object.fromEntries(
                        Object.entries(category.subcategories).map(([subId, subcategory]) => [
                            subId,
                            {
                                ...subcategory,
                                entries: Object.fromEntries(
                                    Object.entries(subcategory.entries).map(([entryId, entry]) => [
                                        entryId,
                                        amounts.has(entry.lineId)
                                            ? { ...entry, amountPlanned: amounts.get(entry.lineId)! }
                                            : entry,
                                    ]),
                                ),
                            },
                        ]),
                    ),
                },
            ]),
        ),
    };
}

export async function runYearlyBudgetFill(
    updates: YearlyBudgetFillUpdate[],
    save: (update: YearlyBudgetFillUpdate) => Promise<void>,
    onProgress: (completed: number) => void,
) {
    const saved: YearlyBudgetFillUpdate[] = [];
    const failed: YearlyBudgetFillUpdate[] = [];
    let next = 0;
    let completed = 0;
    await Promise.all(
        Array.from({ length: Math.min(4, updates.length) }, async () => {
            while (next < updates.length) {
                const update = updates[next++];
                try {
                    await save(update);
                    saved.push(update);
                } catch {
                    failed.push(update);
                }
                onProgress(++completed);
            }
        }),
    );
    return { saved, failed };
}
