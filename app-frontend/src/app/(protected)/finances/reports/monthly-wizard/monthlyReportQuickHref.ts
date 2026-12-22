import { lastNFullMonths } from '@/lib/month-helpers';

export const DEFAULT_MONTHLY_REPORT_POLICIES = {
    pyi: 'BUDGET_ONLY',
    oi: 'IGNORE',
    pye: 'BUDGET_ONLY',
    oe: 'IGNORE',
} as const;

export function monthlyReportQuickHref(team: string, count: number) {
    const months = lastNFullMonths(count);
    const start = months[0];
    const end = months[months.length - 1];
    const { pyi, oi, pye, oe } = DEFAULT_MONTHLY_REPORT_POLICIES;
    const key = ['mr', team, start, end, pyi, oi, pye, oe].join('|');
    const qs = new URLSearchParams({ key, team, start, end, pyi, oi, pye, oe });
    return `/finances/reports/monthly/view?${qs.toString()}`;
}
