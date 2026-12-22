'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { buildMonthlyReport } from '@/app/(protected)/finances/_api/monthly-report-api';
import type { MonthlyReportPolicy } from '@/app/(protected)/finances/_types/monthly-report-types';
import {
    MonthIso,
    lastNFullMonths,
    lastFullMonthISO,
    monthsBetweenInclusive,
    fmtMonth,
} from '@/lib/month-helpers';
import { DEFAULT_MONTHLY_REPORT_POLICIES, monthlyReportQuickHref } from './monthlyReportQuickHref';

/* constants & types */

export type SortablePolicies = MonthlyReportPolicy;

export type WizardState = {
    startMonth: MonthIso | null;
    endMonth: MonthIso | null;
    perYearIncome: SortablePolicies;
    oneOffIncome: SortablePolicies;
    perYearExpense: SortablePolicies;
    oneOffExpense: SortablePolicies;
};

export const LABELS = {
    perYearIncome: {
        get BUDGET_ONLY() { return tr("Use yearly budget per-year values (auto)"); },
        get OCCURRENCE_MONTH() { return tr("Use actuals in the month they occurred"); },
        get IGNORE() { return tr("Neglect"); },
    } as Partial<Record<SortablePolicies, string>>,

    oneOffIncome: {
        get EVENLY_DISTRIBUTE_12M() { return tr("Evenly distribute actuals over the selected range"); },
        get OCCURRENCE_MONTH() { return tr("Use actuals in the month they occurred"); },
        get IGNORE() { return tr("Neglect"); },
    } as Partial<Record<SortablePolicies, string>>,

    perYearExpense: {
        get BUDGET_ONLY() { return tr("Use yearly budget per-year values (auto)"); },
        get EVENLY_DISTRIBUTE_12M() { return tr("Evenly distribute actuals over the selected range"); },
        get OCCURRENCE_MONTH() { return tr("Use actuals in the month they occurred"); },
        get IGNORE() { return tr("Neglect"); },
    } as Partial<Record<SortablePolicies, string>>,

    oneOffExpense: {
        get EVENLY_DISTRIBUTE_12M() { return tr("Evenly distribute actuals over the selected range"); },
        get OCCURRENCE_MONTH() { return tr("Use actuals in the month they occurred (fallback 0 if empty)"); },
        get IGNORE() { return tr("Neglect"); },
    } as Partial<Record<SortablePolicies, string>>,
} as const;


const DEFAULTS = (lastFull: MonthIso): WizardState => ({
    startMonth: lastFull,
    endMonth: lastFull,
    perYearIncome: DEFAULT_MONTHLY_REPORT_POLICIES.pyi,
    oneOffIncome: DEFAULT_MONTHLY_REPORT_POLICIES.oi,
    perYearExpense: DEFAULT_MONTHLY_REPORT_POLICIES.pye,
    oneOffExpense: DEFAULT_MONTHLY_REPORT_POLICIES.oe,
});

/* hook */

export function useMonthlyWizard() {
    const router = useRouter();
    const sp = useSearchParams();
    const { activeTeamId } = useMeContext();

    const lastFull = React.useMemo(() => lastFullMonthISO(), []);
    const last12 = React.useMemo(() => lastNFullMonths(12), []);

    // initialize from URL or defaults
    const [state, setState] = React.useState<WizardState>(() => {
        const date = DEFAULTS(lastFull);
        const start = (sp.get('start') as MonthIso) || date.startMonth!;
        const end   = (sp.get('end') as MonthIso) || date.endMonth!;
        const pyi   = (sp.get('pyi') as SortablePolicies) || date.perYearIncome;
        const oi    = (sp.get('oi')  as SortablePolicies) || date.oneOffIncome;
        const pye   = (sp.get('pye') as SortablePolicies) || date.perYearExpense;
        const oe    = (sp.get('oe')  as SortablePolicies) || date.oneOffExpense;

        const safeStart = last12.includes(start) ? start : date.startMonth!;
        const safeEnd   = last12.includes(end)   ? end   : date.endMonth!;
        const fixed = (safeStart <= safeEnd)
            ? { startMonth: safeStart, endMonth: safeEnd }
            : { startMonth: safeEnd, endMonth: safeStart };

        return { ...date, ...fixed, perYearIncome: pyi, oneOffIncome: oi, perYearExpense: pye, oneOffExpense: oe };
    });

    // URL sync
    React.useEffect(() => {
        const qs = new URLSearchParams();
        qs.set('start', state.startMonth!);
        qs.set('end', state.endMonth!);
        qs.set('pyi', state.perYearIncome);
        qs.set('oi',  state.oneOffIncome);
        qs.set('pye', state.perYearExpense);
        qs.set('oe',  state.oneOffExpense);
        router.replace(`/finances/reports/monthly-wizard?${qs.toString()}`);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        state.startMonth, state.endMonth,
        state.perYearIncome, state.oneOffIncome,
        state.perYearExpense, state.oneOffExpense,
    ]);

    const [activeStep, setActiveStep] = React.useState(0);
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const steps = React.useMemo(
        () => [
            tr("Pick month range"),
            tr("Per-year income policy"),
            tr("One-off income policy"),
            tr("Per-year expenses policy"),
            tr("One-off expenses policy"),
            'Review & Generate',
        ],
        []
    );

    const endChoices = React.useMemo(
        () => last12.filter(m => m >= (state.startMonth ?? last12[0])),
        [last12, state.startMonth]
    );

    const monthsInRange = React.useMemo(() => {
        if (!state.startMonth || !state.endMonth) return [];
        return monthsBetweenInclusive(state.startMonth, state.endMonth);
    }, [state.startMonth, state.endMonth]);

    const canNext = React.useMemo(() => {
        switch (activeStep) {
            case 0: return !!state.startMonth && !!state.endMonth && state.endMonth >= state.startMonth;
            case 1: return !!state.perYearIncome;
            case 2: return !!state.oneOffIncome;
            case 3: return !!state.perYearExpense;
            case 4: return !!state.oneOffExpense;
            case 5: return true;
            default: return false;
        }
    }, [activeStep, state]);

    const goQuick = React.useCallback((n: number) => {
        if (!activeTeamId || !Number.isInteger(n) || n < 1) return;
        router.push(monthlyReportQuickHref(activeTeamId, n));
    }, [activeTeamId, router]);

    const handleSubmit = React.useCallback(async () => {
        if (!activeTeamId) { setError(tr("No active team selected.")); return; }
        setSubmitting(true);
        setError(null);
        try {
            const body = {
                range: { startMonth: state.startMonth!, endMonth: state.endMonth! },
                income: { perYearPolicy: state.perYearIncome, oneOffPolicy: state.oneOffIncome },
                expenses: { perYearPolicy: state.perYearExpense, oneOffPolicy: state.oneOffExpense },
            };

            const report = await buildMonthlyReport(body);

            const key = [
                'mr', activeTeamId, state.startMonth, state.endMonth,
                state.perYearIncome, state.oneOffIncome, state.perYearExpense, state.oneOffExpense,
            ].join('|');

            if (typeof window !== 'undefined') {
                sessionStorage.setItem(key, JSON.stringify({ report, params: body }));
            }

            const qs = new URLSearchParams({
                key, team: activeTeamId, start: state.startMonth!, end: state.endMonth!,
                pyi: state.perYearIncome, oi: state.oneOffIncome, pye: state.perYearExpense, oe: state.oneOffExpense,
            });
            router.push(`/finances/reports/monthly/view?${qs.toString()}`);
        } catch (e: any) {
            setError(e?.message || tr("Failed to generate the report."));
        } finally {
            setSubmitting(false);
        }
    }, [activeTeamId, state, router]);

    const fmtRange = React.useCallback(
        () =>
            state.startMonth && state.endMonth
                ? tr("{0} → {1}  ({2} months)", [fmtMonth(state.startMonth), fmtMonth(state.endMonth), monthsInRange.length])
                : '—',
        [state.startMonth, state.endMonth, monthsInRange.length]
    );

    const resetAll = React.useCallback(() => {
        setState(DEFAULTS(lastFull));
        setActiveStep(0);
    }, [lastFull]);

    return {
        // context deps
        activeTeamId,

        // constants
        LABELS,
        steps,
        last12,

        // state
        state,
        setState,
        activeStep,
        setActiveStep,
        submitting,
        error,
        setError,

        // derived
        endChoices,
        monthsInRange,
        canNext,
        fmtRange,

        // actions
        goQuick,
        handleSubmit,
        resetAll,
    };
}
