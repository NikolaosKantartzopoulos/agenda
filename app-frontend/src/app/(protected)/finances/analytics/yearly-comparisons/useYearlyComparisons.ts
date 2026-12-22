'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';
import { buildMonthlyReport } from '@/app/(protected)/finances/_api/monthly-report-api';
import { listYearlyBudgetHeaders } from '@/app/(protected)/finances/_api/yearly-budget-api';
import type { MonthlyReportDto } from '@/app/(protected)/finances/_types/monthly-report-types';
import { splitIncomeExpenses } from '@/lib/logic-utils/utils/monthly-report-transforms';

export type { MonthlyReportDto };
export type { MonthlyReportRow } from '@/app/(protected)/finances/_types/monthly-report-types';


/** Matches monthly report wizard defaults (useMonthlyWizard). */
export const DEFAULT_REPORT_POLICIES = {
    income: { perYearPolicy: 'BUDGET_ONLY' as const, oneOffPolicy: 'IGNORE' as const },
    expenses: { perYearPolicy: 'BUDGET_ONLY' as const, oneOffPolicy: 'IGNORE' as const },
};

export function totalsExpensesByMonth(report: MonthlyReportDto): number[] {
    const { expenses } = splitIncomeExpenses(report.expenses);
    const byMonth = Array.from({ length: 12 }, () => 0);
    for (const expense of expenses) {
        const index = expense.monthNumber - 1;
        if (index >= 0 && index < 12) byMonth[index] += Number(expense.value || 0);
    }
    return byMonth;
}

/** Up to `count` most recent fiscal years that have a budget (sorted ascending). */
export function defaultComparisonYears(budgetYearsSortedAsc: number[], count = 5): number[] {
    const user = [...new Set(budgetYearsSortedAsc)].sort((a, b) => a - b);
    return user.slice(-count);
}

const EMPTY_YEARS: number[] = [];

function isYearList(value: unknown): value is number[] {
    return Array.isArray(value) && value.every(Number.isInteger);
}

function comparisonYears(budgetYears: number[], savedYears: number[] | null) {
    if (savedYears?.length === 0) return EMPTY_YEARS;
    const available = savedYears?.filter((year) => budgetYears.includes(year));
    return available?.length ? available : defaultComparisonYears(budgetYears);
}

export function useYearlyComparisons() {
    const { activeTeamId, userContextData } = useMeContext();
    const [savedYears, setSavedYears] = useStoredJsonPreference<number[] | null>(
        PREF_KEYS.financesYearlyComparisonsSelectedYears,
        null,
        isYearList,
    );
    const [dismissedError, setDismissedError] = React.useState<Error | null>(null);
    const budgetList = useQuery({
        queryKey: ['yearly-comparisons', activeTeamId, 'budget-years'],
        enabled: !!activeTeamId,
        placeholderData: undefined,
        refetchOnMount: true,
        queryFn: async ({ signal }) => {
            const budgets = await listYearlyBudgetHeaders({ signal });
            return [...new Set(budgets.map(({ fiscalYear }) => fiscalYear))].sort((a, b) => a - b);
        },
    });
    const budgetYears = budgetList.data ?? EMPTY_YEARS;
    const selectedYears = React.useMemo(
        () => new Set(comparisonYears(budgetYears, savedYears)),
        [budgetYears, savedYears],
    );
    const yearsToLoad = [...selectedYears];
    const reportResults = useQueries({
        queries: yearsToLoad.map((year) => ({
            queryKey: ['yearly-comparisons', activeTeamId, userContextData?.currentUser.timezone, year, 'report'],
            placeholderData: undefined,
            refetchOnMount: true,
            queryFn: ({ signal }: { signal: AbortSignal }) => buildMonthlyReport({
                range: { startMonth: `${year}-01`, endMonth: `${year}-12` },
                ...DEFAULT_REPORT_POLICIES,
            }, { signal }),
        })),
    });

    const reportsByYear: Record<number, MonthlyReportDto | undefined> = {};
    const yearErrors: Record<number, string> = {};
    reportResults.forEach(({ data, error }, index) => {
        const year = yearsToLoad[index];
        if (data) reportsByYear[year] = data;
        else if (error) yearErrors[year] = error.message || tr("Request failed");
    });
    const loadingCharts = reportResults.some(({ isPending }) => isPending);

    const toggleYear = (year: number) => {
        setSavedYears((previous) => {
            const next = new Set(comparisonYears(budgetYears, previous));
            if (!next.delete(year)) next.add(year);
            return [...next].sort((a, b) => a - b);
        });
    };

    return {
        activeTeamId,
        budgetYears,
        selectedYears,
        toggleYear,
        selectAllYears: () => setSavedYears(budgetYears),
        clearYears: () => setSavedYears([]),
        reportsByYear,
        yearErrors,
        loadError: budgetList.error && budgetList.error !== dismissedError
            ? budgetList.error.message || tr("Failed to load yearly budgets.")
            : null,
        dismissLoadError: () => setDismissedError(budgetList.error),
        loadingList: !!activeTeamId && budgetList.isPending,
        loadingCharts,
    };
}
