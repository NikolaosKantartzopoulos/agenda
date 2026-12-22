import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch, type ModuleReqInit } from '@/lib/api/moduleClient';
import type { MonthlyReportBuildRequest, MonthlyReportDto } from '../_types/monthly-report-types';

const monthlyReportBase = `${API_BASE}/v1/finances/analytics/reports/monthly/build`;

export async function buildMonthlyReport(
    body: MonthlyReportBuildRequest,
    opts?: Pick<ModuleReqInit, 'signal'>
): Promise<MonthlyReportDto> {
    return moduleFetch<MonthlyReportDto>(monthlyReportBase, {
        method: 'POST',
        body,
        signal: opts?.signal,
    });
}
