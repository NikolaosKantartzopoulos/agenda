'use client';

import * as React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import { getHomeDashboard, homeKeys } from '@/lib/api/v1/home/home-api';
import { financesKeys } from '@/lib/api/v1/finances/finances-api';
import type { HomeDashboardResponse } from '@/lib/api/v1/home/home-types';
import type {
    FinancialBudgetEntryContextDto,
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
} from '@/lib/api/v1/finances/finances-types';
import { getCalendarSeries } from '@/app/(protected)/calendar/_api/calendar-client';
import { calendarKeys } from '@/app/(protected)/calendar/_helpers/calendarKeys';
import type { TeamId as CalendarTeamId } from '@/app/(protected)/calendar/_types/calendar-types';
import { getFolders } from '@/app/(protected)/notes/_api/notes-client';
import { notesKeys } from '@/app/(protected)/notes/_utils/notesKeys';
import type { TeamId as NotesTeamId } from '@/app/(protected)/notes/_types/notes-types';

type HomeDashboardContextValue = {
    data: HomeDashboardResponse | undefined;
    isLoading: boolean;
    error: Error | null;
    categoryById: Record<string, FinancialCategoryContextDto>;
    subcategoryById: Record<string, FinancialSubcategoryContextDto>;
    entryById: Record<string, FinancialBudgetEntryContextDto>;
};

const HomeDashboardContext = React.createContext<HomeDashboardContextValue | null>(null);

function buildMaps(financesContext: HomeDashboardResponse['financesContext'] | undefined) {
    const categoryById: Record<string, FinancialCategoryContextDto> = {};
    const subcategoryById: Record<string, FinancialSubcategoryContextDto> = {};
    const entryById: Record<string, FinancialBudgetEntryContextDto> = {};

    for (const c of financesContext?.categories ?? []) categoryById[c.categoryId] = c;
    for (const s of financesContext?.subcategories ?? []) subcategoryById[s.subcategoryId] = s;
    for (const e of financesContext?.entries ?? []) entryById[e.entryId] = e;

    return { categoryById, subcategoryById, entryById };
}

export function HomeDashboardProvider({
    children,
    topPicksLimit = 18,
    latestLimit = 5,
}: {
    children: React.ReactNode;
    topPicksLimit?: number;
    latestLimit?: number;
}) {
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded } = useMeContext();
    const tz = React.useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

    const enabled = Boolean(isLoaded && activeTeamId);

    const { data, isLoading, error, dataUpdatedAt, isFetching, isFetched } = useQuery({
        queryKey: homeKeys.dashboard(activeTeamId || 'missing', tz, topPicksLimit, latestLimit),
        queryFn: () => getHomeDashboard(activeTeamId!, tz, topPicksLimit, latestLimit),
        enabled,
        staleTime: 5 * 60 * 1000,
    });

    React.useEffect(() => {
        if (!data) return;
        // console.info('[TX_LATEST] home dashboard', {
        //     at: new Date().toISOString(),
        //     dataUpdatedAt: dataUpdatedAt ? new Date(dataUpdatedAt).toISOString() : null,
        //     isFetching,
        //     isFetched,
        //     latest: (data.latestOngoingTransactions ?? []).map((tx) => ({
        //         id: tx.id,
        //         transactionDate: tx.transactionDate,
        //         updatedAt: tx.updatedAt,
        //         note: tx.note,
        //     })),
        // });
    }, [data, dataUpdatedAt, isFetching, isFetched]);

    // Seed finances context so navigation to tx create can reuse labels/colours without refetching.
    React.useEffect(() => {
        if (!activeTeamId || !data?.financesContext) return;
        queryClient.setQueryData(financesKeys.context(activeTeamId), data.financesContext);
    }, [activeTeamId, data?.financesContext, queryClient]);

    // Warm Note/Event pickers after dashboard — avoid competing with first-paint HTTP.
    React.useEffect(() => {
        if (!activeTeamId || !data) return;

        void queryClient.prefetchQuery({
            queryKey: notesKeys.folders(activeTeamId),
            queryFn: () => getFolders(activeTeamId as NotesTeamId),
            staleTime: 5 * 60 * 1000,
        });

        void queryClient.prefetchQuery({
            queryKey: calendarKeys.seriesStrip(activeTeamId),
            queryFn: () =>
                getCalendarSeries(activeTeamId as CalendarTeamId, { pastEntries: 'true' }),
            staleTime: 5 * 60 * 1000,
        });
    }, [activeTeamId, data, queryClient]);

    const maps = React.useMemo(() => buildMaps(data?.financesContext), [data?.financesContext]);

    const value = React.useMemo<HomeDashboardContextValue>(
        () => ({
            data,
            isLoading,
            error: error instanceof Error ? error : error ? new Error(String(error)) : null,
            ...maps,
        }),
        [data, isLoading, error, maps]
    );

    return <HomeDashboardContext.Provider value={value}>{children}</HomeDashboardContext.Provider>;
}

export function useHomeDashboardContext() {
    const ctx = React.useContext(HomeDashboardContext);
    if (!ctx) {
        throw new Error('useHomeDashboardContext must be used within HomeDashboardProvider');
    }
    return ctx;
}
