'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { useFinancesUi } from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { useMonthlyReport } from '../../../monthly/view/useMonthlyReport';
import {
    buildSubcategoryChart,
    buildUserChart,
    type CategoryHistoryChartBuild,
} from '../_utils/categoryHistoryChart';

export function useCategoryHistoryChart() {
    const params = useParams();
    const categoryId = typeof params.categoryId === 'string' ? params.categoryId : '';

    const { report, loading, error, key, team, start, end, pyi, oi, pye, oe } = useMonthlyReport();
    const { subcategories, categoryById, subcategoryById, entries } = useFinances();
    const { labelForEntry, colorForUser } = useFinancesUi();

    const backHref = React.useMemo(() => {
        const sp = new URLSearchParams();
        if (key) sp.set('key', key);
        if (team) sp.set('team', team);
        if (start) sp.set('start', start);
        if (end) sp.set('end', end);
        if (pyi) sp.set('pyi', pyi);
        if (oi) sp.set('oi', oi);
        if (pye) sp.set('pye', pye);
        if (oe) sp.set('oe', oe);
        const query = sp.toString();
        return `/finances/reports/monthly/view${query ? `?${query}` : ''}`;
    }, [key, team, start, end, pyi, oi, pye, oe]);

    const categoryMeta = categoryId ? categoryById[categoryId] : undefined;
    const categoryDisplayName = categoryMeta?.categoryDisplayName ?? null;

    const getSubcategoryId = React.useCallback(
        (displayName: string) =>
            subcategories.find((s) => s.subcategoryDisplayName === displayName)?.subcategoryId ?? null,
        [subcategories]
    );

    const chartProps = React.useMemo((): CategoryHistoryChartBuild => {
        if (!report?.startMonth || !report?.endMonth || !categoryDisplayName) {
            return { labels: [], datasets: [], empty: true };
        }
        return buildSubcategoryChart({
            report,
            categoryDisplayName,
            categoryColor: categoryMeta?.effectiveHexColor ?? '#111',
            getSubcategoryId,
            subcategoryHex: (id) => subcategoryById[id]?.subcategoryEffectiveHexColor ?? undefined,
        });
    }, [report, categoryDisplayName, categoryMeta, subcategoryById, getSubcategoryId]);

    const userChartProps = React.useMemo((): CategoryHistoryChartBuild | null => {
        if (!categoryId || !report?.startMonth || !report?.endMonth || !categoryDisplayName) return null;
        return buildUserChart({
            categoryId,
            report,
            categoryDisplayName,
            categoryColor: categoryMeta?.effectiveHexColor ?? '#111',
            entries,
            getSubcategoryId,
            labelForUser: (username) => labelForEntry({ username }),
            colorForUser,
        });
    }, [
        categoryId, report, categoryDisplayName, categoryMeta, entries,
        getSubcategoryId, labelForEntry, colorForUser,
    ]);

    return {
        categoryId,
        categoryMeta,
        categoryDisplayName,
        report,
        loading,
        error,
        backHref,
        chartProps,
        userChartProps,
    };
}
