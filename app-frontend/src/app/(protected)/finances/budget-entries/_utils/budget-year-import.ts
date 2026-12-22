import type {
    FinancialBudgetEntryContextDto,
    UpdateBudgetEntryPayload,
} from '@/lib/api/v1/finances/finances-types';
import type { YearBudgetView } from '../../_types/yearly-budget-types';

export type BudgetYearChange = {
    entryId: string;
    categoryName: string;
    subcategoryName: string;
    entryName: string;
    currencyCode: string;
    currentAmount: number;
    newAmount: number;
};

function moneyInCents(value: unknown): number | null {
    if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        (typeof value === 'string' && !value.trim())
    )
        return null;
    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) : null;
}

export function buildBudgetYearChanges(tree: YearBudgetView, entries: FinancialBudgetEntryContextDto[]) {
    const byId = new Map(entries.map((entry) => [entry.entryId, entry]));
    const changes: BudgetYearChange[] = [];
    let skipped = 0;
    for (const category of Object.values(tree.categories)) {
        for (const subcategory of Object.values(category.subcategories)) {
            for (const yearlyEntry of Object.values(subcategory.entries)) {
                const entry = byId.get(yearlyEntry.id);
                const current = moneyInCents(entry?.expectedAbsoluteAnnualAmount);
                const next = moneyInCents(yearlyEntry.amountPlanned);
                if (!entry || current === null || next === null) {
                    skipped++;
                    continue;
                }
                if (current === next) continue;
                changes.push({
                    entryId: entry.entryId,
                    categoryName: entry.categoryDisplayName || category.name,
                    subcategoryName: entry.subcategoryDisplayName || subcategory.name,
                    entryName: entry.entryDisplayName || yearlyEntry.name,
                    currencyCode: entry.currencyCode,
                    currentAmount: current / 100,
                    newAmount: next / 100,
                });
            }
        }
    }
    changes.sort(
        (a, b) =>
            a.categoryName.localeCompare(b.categoryName) ||
            a.subcategoryName.localeCompare(b.subcategoryName) ||
            a.entryName.localeCompare(b.entryName),
    );
    return { changes, skipped };
}

/** Update only reviewed, selected entries, leaving every other entry field untouched. */
export async function applyBudgetYearChanges(
    changes: BudgetYearChange[],
    selected: ReadonlySet<string>,
    save: (id: string, payload: UpdateBudgetEntryPayload) => Promise<void>,
    onProgress: (completed: number) => void,
) {
    const updates = changes.filter((change) => selected.has(change.entryId));
    const saved: string[] = [];
    const failed: string[] = [];
    let next = 0;
    let completed = 0;
    await Promise.all(
        Array.from({ length: Math.min(4, updates.length) }, async () => {
            while (next < updates.length) {
                const change = updates[next++];
                try {
                    await save(change.entryId, { expectedAnnualAmount: change.newAmount });
                    saved.push(change.entryId);
                } catch {
                    failed.push(change.entryId);
                }
                onProgress(++completed);
            }
        }),
    );
    return { saved, failed };
}
