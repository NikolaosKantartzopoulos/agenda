import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type { ExpectedBalanceResponse } from '../_types/expected-balance-types';

export async function getExpectedBalance(
    year: number,
    monthsPeriod: number
): Promise<ExpectedBalanceResponse> {
    const params = new URLSearchParams({
        year: String(year),
        monthsPeriod: String(monthsPeriod),
    });
    return moduleFetch<ExpectedBalanceResponse>(
        `${API_BASE}/v1/finances/analytics/expected-balance?${params}`
    );
}
