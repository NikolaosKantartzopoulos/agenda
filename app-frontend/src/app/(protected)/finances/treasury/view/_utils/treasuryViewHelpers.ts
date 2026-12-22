import type { Theme } from '@mui/material/styles';
import type { TreasuryMatrixDto } from '@/app/(protected)/finances/treasury/_hooks/useTreasuryLogic';

export type TreasuryViewMode = 'DATES' | 'YEARLY_AVERAGES';

export function lightenHex(hex?: string | null, alpha = 0.15): string | undefined {
    if (!hex) return undefined;
    const h = hex.replace('#', '');
    if (h.length !== 6) return undefined;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

export function yearFromTreasuryRow(
    mode: TreasuryViewMode,
    row: TreasuryMatrixDto['rows'][number]
): number | null {
    if (mode === 'YEARLY_AVERAGES') {
        const y = row.keyYear;
        return typeof y === 'number' && Number.isFinite(y) ? y : null;
    }
    const d = row.keyDate;
    if (!d) return null;
    const m = /^(\d{4})/.exec(String(d));
    return m ? parseInt(m[1], 10) : null;
}

export function isEvenCalendarYear(
    mode: TreasuryViewMode,
    row: TreasuryMatrixDto['rows'][number]
): boolean {
    const y = yearFromTreasuryRow(mode, row);
    return y !== null && y % 2 === 0;
}

export function evenYearRowCellSx(theme: Theme, evenYear: boolean, ownerTint?: string | null) {
    if (!evenYear) {
        return ownerTint ? { backgroundColor: ownerTint } : {};
    }
    const base =
        theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.07)' : theme.palette.grey[100];
    if (!ownerTint) {
        return { bgcolor: base };
    }
    return {
        backgroundColor: `color-mix(in srgb, ${ownerTint} 78%, ${base} 22%)`,
    };
}

export function treasuryRowKey(
    mode: TreasuryViewMode,
    row: TreasuryMatrixDto['rows'][number],
    index: number
) {
    return mode === 'DATES' ? `d-${row.keyDate ?? index}` : `y-${row.keyYear ?? index}`;
}

export function barColorForTotal(val: number, max: number) {
    if (!max || max <= 0) return 'hsl(0, 60%, 55%)';
    const ratio = Math.max(0, Math.min(1, val / max));
    const hue = 120 * ratio;
    return `hsl(${hue}, 60%, 45%)`;
}
