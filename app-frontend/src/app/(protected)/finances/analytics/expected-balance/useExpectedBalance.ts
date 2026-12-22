'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getExpectedBalance } from '@/app/(protected)/finances/_api/expected-balance-api';
import type { ExpectedBalanceResponse } from '@/app/(protected)/finances/_types/expected-balance-types';
import { apiErrorFromUnknown } from '@/lib/errors/errorCore';
import { useMeContext } from '@/contexts/me-context';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';

function isMonthsPeriod(value: unknown): value is 1 | 3 | 6 | 9 | 12 {
    return value === 1 || value === 3 || value === 6 || value === 9 || value === 12;
}

export type { ExpectedBalanceResponse } from '@/app/(protected)/finances/_types/expected-balance-types';

export function useExpectedBalance() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const requestedMonths = Number(searchParams.get('months'));
    const { activeTeamId } = useMeContext();
    const currentYear = React.useMemo(() => new Date().getFullYear(), []);

    const [storedMonths, setStoredMonths] = useStoredJsonPreference<1 | 3 | 6 | 9 | 12>(
        PREF_KEYS.financesExpectedBalanceMonthsPeriod,
        6,
        isMonthsPeriod,
    );
    const monthsFromUrl = isMonthsPeriod(requestedMonths) ? requestedMonths : null;
    const monthsPeriod = monthsFromUrl ?? storedMonths;

    const setMonthsPeriod = (months: typeof monthsPeriod) => {
        if (monthsFromUrl === null) {
            setStoredMonths(months);
            return;
        }
        const qs = new URLSearchParams(searchParams.toString());
        qs.set('months', String(months));
        router.replace(`/finances/analytics/expected-balance?${qs.toString()}`, { scroll: false });
    };

    const [data, setData] = React.useState<ExpectedBalanceResponse | null>(null);
    const [loading, setLoading] = React.useState(false);
    const [err, setErr] = React.useState<string | null>(null);

    const load = React.useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setErr(null);
        try {
            const json = await getExpectedBalance(currentYear, monthsPeriod);
            setData(json);
        } catch (e: unknown) {
            setErr(apiErrorFromUnknown(e).message);
        } finally {
            setLoading(false);
        }
    }, [activeTeamId, monthsPeriod, currentYear]);

    React.useEffect(() => {
        void load();
    }, [load]);

    const finalPositive = (data?.expectedPerYearFinalBalance ?? 0) >= 0;

    const budgetLink = React.useMemo(
        () => `/finances/yearly-budget/${data?.year ?? currentYear}`,
        [data?.year, currentYear]
    );

    const ongoingLink = React.useMemo(() => {
        if (!data?.fromDate) return '#';
        const qs = new URLSearchParams({
            dateFrom: data.fromDate,
            sortBy: 'date',
            sortDir: 'desc',
        });
        return `/finances/transactions/ongoing/all?${qs.toString()}`;
    }, [data?.fromDate]);

    const oneOffLink = React.useMemo(() => {
        if (!data?.fromDate) return '#';
        const qs = new URLSearchParams({
            dateFrom: data.fromDate,
            sortBy: 'date',
            sortDir: 'desc',
        });
        return `/finances/transactions/one-off/all?${qs.toString()}`;
    }, [data?.fromDate]);

    return {
        monthsPeriod,
        setMonthsPeriod,
        data,
        loading,
        err,
        finalPositive,
        budgetLink,
        ongoingLink,
        oneOffLink,
        reload: load,
        activeTeamId,
        currentYear,
    };
}
