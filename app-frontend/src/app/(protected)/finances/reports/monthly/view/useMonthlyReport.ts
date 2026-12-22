'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { buildMonthlyReport } from '@/app/(protected)/finances/_api/monthly-report-api';
import type {
    MonthlyReportDto,
    MonthlyReportPolicy,
    MonthlyReportRow,
} from '@/app/(protected)/finances/_types/monthly-report-types';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

export type { MonthlyReportDto };
export type MonthlyExpenseEntryDto = MonthlyReportRow;

function reportRowsHaveYear(report: MonthlyReportDto): boolean {
    return (report.expenses ?? []).every((row) => typeof row.year === 'number');
}

export type BackendError = {
    status?: number;
    code?: string;
    message?: string;
    meta?: any;
    severity?: string;
    retryable?: boolean;
    path?: string;
};


export function useMonthlyReport() {
    const sp = useSearchParams();
    const { activeTeamId } = useMeContext();

    // Pull flattened context from the new finances hook
    const { categories, subcategories, entries } = useFinances();

    // raw params
    const key = sp.get('key') || '';
    const teamQ = sp.get('team') || '';
    const start = sp.get('start') || '';
    const end = sp.get('end') || '';
    const pyi = sp.get('pyi') || '';
    const oi = sp.get('oi') || '';
    const pye = sp.get('pye') || '';
    const oe = sp.get('oe') || '';

    // resolved team
    const team = teamQ || activeTeamId || '';

    const [report, setReport] = React.useState<MonthlyReportDto | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<BackendError | null>(null);

    // local UI
    const [showExplainer, setShowExplainer] = useStoredBooleanPreference(
        PREF_KEYS.financesMonthlyReportShowExplainer,
        false,
    );
    const [showBuckets, setShowBuckets] = useStoredBooleanPreference(
        PREF_KEYS.financesMonthlyReportShowBuckets,
        false,
    );
    const [collapseBase, setCollapseBase] = useStoredBooleanPreference(
        PREF_KEYS.financesMonthlyReportCollapseBase,
        false,
    );

    const isReload = React.useMemo(() => {
        if (typeof window === 'undefined') return false;
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        return nav?.type === 'reload';
    }, []);

    // category → subcategory → entries tree from finances context

    const tree = React.useMemo(() => {
        const out: Record<
            string,
            {
                category: {
                    id: string;
                    displayName: string;
                    transactionType: 'INCOME' | 'EXPENSE' | null;
                    hexColor?: string | null;
                };
                subcats: Record<
                    string,
                    {
                        subcat: {
                            id: string;
                            displayName: string;
                            categoryId: string;
                            hexColor?: string | null;
                        };
                        entries: Array<{
                            id: string;
                            username: string | null;
                            expectedAnnualAmount: number;
                            frequency: 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null | undefined;
                        }>;
                    }
                >;
            }
        > = {};

        // Seed categories
        for (const category2 of categories ?? []) {
            out[category2.categoryId] ||= {
                category: {
                    id: category2.categoryId,
                    displayName: category2.categoryDisplayName,
                    transactionType: (category2.categoryTransactionType ?? null) as any,
                    hexColor: category2.effectiveHexColor ?? category2.categoryHexColor ?? null,
                },
                subcats: {},
            };
        }

        // Seed subcategories
        for (const subcategory2 of subcategories ?? []) {
            const catId = subcategory2.categoryId;
            if (!out[catId]) {
                // category missing from context seed
                out[catId] = {
                    category: {
                        id: catId,
                        displayName: subcategory2.categoryDisplayName,
                        transactionType: (subcategory2.categoryTransactionType ?? null) as any,
                        hexColor: subcategory2.categoryEffectiveHexColor ?? null,
                    },
                    subcats: {},
                };
            }
            out[catId].subcats[subcategory2.subcategoryId] ||= {
                subcat: {
                    id: subcategory2.subcategoryId,
                    displayName: subcategory2.subcategoryDisplayName,
                    categoryId: catId,
                    hexColor: subcategory2.subcategoryEffectiveHexColor ?? subcategory2.subcategoryHexColor ?? null,
                },
                entries: [],
            };
        }

        // Attach entries under their subcategories
        for (const entry2 of entries ?? []) {
            const catId = entry2.categoryId;
            const subId = entry2.subcategoryId;
            if (!out[catId]) {
                out[catId] = {
                    category: {
                        id: catId,
                        displayName: entry2.categoryDisplayName,
                        transactionType: (entry2.categoryTransactionType ?? null) as any,
                        hexColor: entry2.categoryEffectiveHexColor ?? null,
                    },
                    subcats: {},
                };
            }
            if (!out[catId].subcats[subId]) {
                out[catId].subcats[subId] = {
                    subcat: {
                        id: subId,
                        displayName: entry2.subcategoryDisplayName,
                        categoryId: catId,
                        hexColor: entry2.subcategoryEffectiveHexColor ?? entry2.subcategoryHexColor ?? null,
                    },
                    entries: [],
                };
            }
            out[catId].subcats[subId].entries.push({
                id: entry2.entryId,
                username: entry2.budgetEntryTiedUserUsername ?? null,
                expectedAnnualAmount: Number(entry2.expectedAbsoluteAnnualAmount ?? 0),
                frequency: entry2.frequency,
            });
        }

        return out;
    }, [categories, subcategories, entries]);

    React.useEffect(() => {
        const tryLoad = async () => {
            setLoading(true);
            setError(null);
            try {
                let payload: { report: MonthlyReportDto; params: any } | null = null;

                // session cache on first navigation (not on reload)
                if (!isReload && typeof window !== 'undefined' && key) {
                    const raw = sessionStorage.getItem(key);
                    if (raw) payload = JSON.parse(raw);
                }

                if (payload?.report && reportRowsHaveYear(payload.report)) {
                    setReport(payload.report);
                    return;
                }

                // validate input for rebuild
                if (!team || !start || !end || !pyi || !oi || !pye || !oe) {
                    throw Object.assign(new Error(tr("Missing parameters to recompute the report.")), {
                        details: { code: 'validation_missing_required_field' },
                    });
                }

                const body = {
                    range: { startMonth: start, endMonth: end },
                    income: {
                        perYearPolicy: pyi as MonthlyReportPolicy,
                        oneOffPolicy: oi as MonthlyReportPolicy,
                    },
                    expenses: {
                        perYearPolicy: pye as MonthlyReportPolicy,
                        oneOffPolicy: oe as MonthlyReportPolicy,
                    },
                };
                const fresh = await buildMonthlyReport(body);
                setReport(fresh);

                if (typeof window !== 'undefined' && key) {
                    sessionStorage.setItem(key, JSON.stringify({ report: fresh, params: body }));
                }
            } catch (e: any) {
                const be: BackendError | null = e?.api
                    ? {
                          status: e.api.httpStatus,
                          code: e.api.code,
                          message: e.api.message,
                          meta: e.api.meta,
                      }
                    : { message: e?.message ?? tr("Failed to load report.") };
                setError(be);
            } finally {
                setLoading(false);
            }
        };

        void tryLoad();
    }, [key, team, start, end, pyi, oi, pye, oe, isReload]);

    const formatMonthYear = React.useCallback((input: string) => {
        if (!input) return '';
        const date = new Date(input);
        return new Intl.DateTimeFormat(intlLocale(), { month: '2-digit', year: '2-digit' }).format(date);
    }, []);

    return {
        // data
        report,
        loading,
        error,

        // params
        key,
        team,
        start,
        end,
        pyi,
        oi,
        pye,
        oe,

        // UI state
        showExplainer,
        setShowExplainer,
        showBuckets,
        setShowBuckets,
        collapseBase,
        setCollapseBase,

        // helpers
        formatMonthYear,

        // model tree for buckets (built from new context)
        tree,
    };
}
