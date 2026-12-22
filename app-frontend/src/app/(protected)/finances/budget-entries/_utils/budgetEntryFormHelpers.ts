import type { FinancialCategoryContextDto } from '@/lib/api/v1/finances/finances-types';

export type TxFrequency = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF';

export const to2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

export function linkAnnualMonthly(
    field: 'annual' | 'monthly',
    value: string
): { annual: string; monthly: string } {
    const num = Number(value);
    if (field === 'annual') {
        return {
            annual: value,
            monthly: value === '' || isNaN(num) ? '' : to2(num / 12),
        };
    }
    return {
        monthly: value,
        annual: value === '' || isNaN(num) ? '' : to2(num * 12),
    };
}

export function categoryHexColor(c: FinancialCategoryContextDto): string | null {
    return c.effectiveHexColor ?? c.categoryHexColor ?? null;
}

export function subcategoryHexColor(
    s: { subcategoryEffectiveHexColor?: string | null; subcategoryHexColor?: string | null; categoryEffectiveHexColor?: string | null }
): string | undefined {
    return s.subcategoryEffectiveHexColor || s.subcategoryHexColor || s.categoryEffectiveHexColor || undefined;
}

export function subcategoryListItemColor(
    s: { effectiveColor?: string | null; ownerUsername?: string | null; hexColor?: string | null },
    memberMap: Record<string, { color: string | null }>
): string | undefined {
    if (s.effectiveColor) return s.effectiveColor;
    if (s.ownerUsername) {
        const user = memberMap[s.ownerUsername];
        if (user?.color) return user.color;
    }
    return s.hexColor ?? undefined;
}
