import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { moduleFetch, type ModuleReqInit } from '@/lib/api/moduleClient';
import type {
    AddYearlyBudgetLinesRequest,
    CreateYearlyBudgetRequest,
    YearBudgetView,
    YearlyBudgetHeaderResponse,
    YearlyBudgetLineSummary,
} from '../_types/yearly-budget-types';

const yearlyBudgetBase = `${API_BASE}/v1/finances/yearly-budgets`;

export async function listYearlyBudgetHeaders(
    opts?: Pick<ModuleReqInit, 'signal'>
): Promise<YearlyBudgetHeaderResponse[]> {
    return moduleFetch<YearlyBudgetHeaderResponse[]>(yearlyBudgetBase, {
        signal: opts?.signal,
    });
}

export async function getYearlyBudgetHeader(fiscalYear: number): Promise<YearlyBudgetHeaderResponse> {
    return moduleFetch<YearlyBudgetHeaderResponse>(`${yearlyBudgetBase}/${fiscalYear}`);
}

/** Returns null when no budget exists for the fiscal year (404). */
export async function getYearlyBudgetHeaderOrNull(
    fiscalYear: number
): Promise<YearlyBudgetHeaderResponse | null> {
    try {
        return await getYearlyBudgetHeader(fiscalYear);
    } catch (e: unknown) {
        const status = (e as { httpStatus?: number })?.httpStatus;
        if (status === 404) return null;
        throw e;
    }
}

export async function getYearlyBudgetTree(fiscalYear: number): Promise<YearBudgetView> {
    return moduleFetch<YearBudgetView>(`${yearlyBudgetBase}/${fiscalYear}/tree`);
}

export async function listYearlyBudgetLines(
    fiscalYear: number,
    opts?: Pick<ModuleReqInit, 'signal'>,
): Promise<YearlyBudgetLineSummary[]> {
    return moduleFetch<YearlyBudgetLineSummary[]>(`${yearlyBudgetBase}/${fiscalYear}/lines`, {
        signal: opts?.signal,
    });
}

export async function patchYearlyBudgetLine(
    headerId: string,
    lineId: string,
    amountPlanned: number
): Promise<void> {
    await moduleFetch<void>(`${yearlyBudgetBase}/${headerId}/lines/${lineId}`, {
        method: 'PATCH',
        body: { amountPlanned },
    });
}

export async function deleteYearlyBudgetLine(headerId: string, lineId: string): Promise<void> {
    await moduleFetch<void>(`${yearlyBudgetBase}/${headerId}/lines/${lineId}`, { method: 'DELETE' });
}

export async function addYearlyBudgetLines(
    headerId: string,
    body: AddYearlyBudgetLinesRequest
): Promise<void> {
    await moduleFetch<void>(`${yearlyBudgetBase}/${headerId}/lines`, { method: 'POST', body });
}

export async function deleteYearlyBudget(headerId: string): Promise<void> {
    await moduleFetch<void>(`${yearlyBudgetBase}/${headerId}`, { method: 'DELETE' });
}

export async function createYearlyBudget(body: CreateYearlyBudgetRequest): Promise<void> {
    await moduleFetch<void>(yearlyBudgetBase, { method: 'POST', body });
}

/** Existence probe without throwing on 404 (finalize page). */
export async function yearlyBudgetExists(fiscalYear: number): Promise<boolean> {
    const res = await apiFetch(`${yearlyBudgetBase}/${fiscalYear}`, { method: 'GET' });
    return res.ok;
}
