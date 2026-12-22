import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch, type ModuleReqInit } from '@/lib/api/moduleClient';
import type { CompareRow, UserSpendReportResponse } from '@/lib/api/v1/finances/finances-types';
import type { MonthlyReportDto } from '../_types/monthly-report-types';

export async function getMonthlyExpensesAnalytics(
    months: number,
    opts?: Pick<ModuleReqInit, 'signal'>
): Promise<MonthlyReportDto> {
    return moduleFetch<MonthlyReportDto>(
        `${API_BASE}/v1/finances/analytics/monthly-expenses/months/${months}`,
        { signal: opts?.signal }
    );
}

export type CompareKind = 'ongoing' | 'per-year' | 'one-off';

export async function getCompareReport(
    kind: CompareKind,
    fromDate: string,
    toDate: string,
    opts?: Pick<ModuleReqInit, 'signal'>
): Promise<CompareRow[]> {
    const qs = new URLSearchParams({ fromDate, toDate });
    return moduleFetch<CompareRow[]>(
        `${API_BASE}/v1/finances/analytics/compare/${encodeURIComponent(kind)}?${qs}`,
        { signal: opts?.signal }
    );
}

export async function getUserAnalyticsReport(
    months: number,
    opts?: Pick<ModuleReqInit, 'signal'>
): Promise<UserSpendReportResponse> {
    return moduleFetch<UserSpendReportResponse>(
        `${API_BASE}/v1/finances/analytics/reports/user?months=${months}`,
        { signal: opts?.signal }
    );
}
