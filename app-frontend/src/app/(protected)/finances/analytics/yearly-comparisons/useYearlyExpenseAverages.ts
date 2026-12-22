'use client';

import { queryOptions, useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import { buildMonthlyReport } from '@/app/(protected)/finances/_api/monthly-report-api';
import { useMeContext } from '@/contexts/me-context';
import {
    DEFAULT_AVERAGE_MONTHS, superMarketExpenseMonths, type AverageMonthsByYear,
} from './_utils/yearly-expenses';
import { DEFAULT_REPORT_POLICIES } from './useYearlyComparisons';

export function useYearlyExpenseAverages(years: number[], averageMonthsByYear: AverageMonthsByYear) {
    const { activeTeamId, userContextData } = useMeContext();
    const timeZone = userContextData?.currentUser.timezone;
    const queryClient = useQueryClient();

    // Omit annual expenses so budget allocations cannot count as months of supermarket activity.
    const ongoingExpensesQuery = (year: number) => queryOptions({
        queryKey: ['yearly-comparisons', activeTeamId, timeZone, year, 'ongoing-expenses'],
        placeholderData: undefined,
        refetchOnMount: true,
        queryFn: ({ signal }) => buildMonthlyReport({
            range: { startMonth: `${year}-01`, endMonth: `${year}-12` },
            income: DEFAULT_REPORT_POLICIES.income,
            expenses: { ...DEFAULT_REPORT_POLICIES.expenses, perYearPolicy: 'IGNORE' },
        }, { signal }),
    });

    const queryYears = activeTeamId ? years.filter((year) =>
        (averageMonthsByYear[year] ?? DEFAULT_AVERAGE_MONTHS) !== DEFAULT_AVERAGE_MONTHS) : [];
    const ongoingResults = useQueries({ queries: queryYears.map(ongoingExpensesQuery) });
    const autoCalculate = useMutation({
        mutationFn: async (selectedYears: number[]): Promise<AverageMonthsByYear> => {
            const counts = await Promise.all(selectedYears.map(async (year) => {
                const report = await queryClient.fetchQuery(ongoingExpensesQuery(year));
                return [year, superMarketExpenseMonths(report) || DEFAULT_AVERAGE_MONTHS] as const;
            }));
            return Object.fromEntries(counts);
        },
    });

    const ongoingReports = new Map(
        ongoingResults.flatMap(({ data }, index) => data ? [[queryYears[index], data] as const] : [])
    );
    const unavailableAverageYears = new Set(queryYears.filter((year) => !ongoingReports.has(year)));
    const failedAverages = ongoingResults.filter(({ isError, data }) => isError && !data);
    return {
        ongoingReports,
        unavailableAverageYears,
        averageMonthsByYear,
        autoCalculate,
        loading: ongoingResults.some(({ isPending }) => isPending),
        hasError: failedAverages.length > 0,
        retry: () => failedAverages.forEach(({ refetch }) => void refetch()),
    };
}
