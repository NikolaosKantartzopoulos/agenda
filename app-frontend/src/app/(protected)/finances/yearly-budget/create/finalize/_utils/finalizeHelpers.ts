import { intlLocale } from '@/i18n/locale';
export function shortId(id: string) {
    return id?.slice(0, 8) ?? '—';
}

export function round2(n: number) {
    return Math.round(n * 100) / 100;
}

export function clampMoney(input: string): number {
    if (!input?.trim()) return 0;
    const n = Number(input);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, round2(n));
}

export function formatMoney(n: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 2,
        }).format(n);
    } catch {
        return `${n.toFixed(2)}`;
    }
}
