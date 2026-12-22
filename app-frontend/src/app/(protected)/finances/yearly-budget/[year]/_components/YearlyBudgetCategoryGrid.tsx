'use client';

import { Alert, Box } from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import type { CardSort } from '../useYearlyBudgetYear';
import type { YearlyBudgetComputedCategory } from '../_types/yearly-budget-year-types';
import YearlyBudgetDesktopCategoryCard from './YearlyBudgetDesktopCategoryCard';

type FinancesLookup = {
    categoryById?: Record<string, { categoryHexColor?: string | null; effectiveHexColor?: string | null }>;
    subcategoryById?: Record<
        string,
        { subcategoryHexColor?: string | null; subcategoryEffectiveHexColor?: string | null }
    >;
    entryById: Record<string, { entryDisplayName?: string } | undefined>;
};

type Props = {
    categories: YearlyBudgetComputedCategory[];
    cardSort: CardSort;
    lookup: FinancesLookup;
    formatMoney: (n: number) => string;
    onEditEntry: (entryId: string, label: string, amount: number, lineId: string) => void;
    onDeleteEntry: (entryId: string, lineId: string) => void;
};

export default function YearlyBudgetCategoryGrid({
    categories,
    cardSort,
    lookup,
    formatMoney,
    onEditEntry,
    onDeleteEntry,
}: Props) {
    const sorted = categories.slice().sort((a, b) => {
        if (cardSort === 'AZ') return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });

        return (b.abs ?? 0) - (a.abs ?? 0);
    });

    if (!categories.length) return <Alert severity="info">{tr('No budget entries yet.')}</Alert>;

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
                alignItems: 'start',
                width: '100%',
                minWidth: 0,
            }}
        >
            {sorted.map((cat) => {
                return (
                    <YearlyBudgetDesktopCategoryCard
                        key={cat.id}
                        cat={cat}
                        lookup={lookup}
                        formatMoney={formatMoney}
                        onEditEntry={onEditEntry}
                        onDeleteEntry={onDeleteEntry}
                    />
                );
            })}
        </Box>
    );
}
