'use client';

import { intlLocale } from '@/i18n/locale';
import { useI18n } from '@/i18n/I18nProvider';
import { translate as tr } from '@/i18n/translate';



import * as React from 'react';
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { MonthlyReportSummary } from './_components/MonthlyReportSummary';
import { MonthlyReportCharts } from './_components/MonthlyReportCharts';
import { MonthlyReportPivot } from './_components/MonthlyReportPivot';
import MonthlyReportExplainer from './_components/MonthlyReportExplainer';
import MonthlyReportBucketsFromBudget from './_components/MonthlyReportBucketsFromBudget';
import { useMonthlyReport } from './useMonthlyReport';
import {MonthlyReportHeader} from "@/app/(protected)/finances/reports/monthly/view/_components/MonthlyReportHeader";
import LoadingSpinner from '@/components/LoadingSpinner';
import { lastFullMonthISO, lastNFullMonths } from '@/lib/month-helpers';
import { columnsForRange } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

const CREATE_BUDGET_URL = '/finances/yearly-budget/create';

export default function MonthlyReportViewPage() {
    const router = useRouter();
    const { locale } = useI18n();
    const [hideDecimals, setHideDecimals] = useStoredBooleanPreference(PREF_KEYS.financesReportsHideDecimals, true);
    const moneyFormatter = React.useMemo(
        () => new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: hideDecimals ? 0 : 2 }),
        [locale, hideDecimals],
    );
    const reportQuery = useSearchParams().toString();
    const {
        report, loading, error,
        showExplainer, setShowExplainer,
        showBuckets, setShowBuckets,
        collapseBase, setCollapseBase,
        team, pyi, oi, pye, oe,
        tree,
    } = useMonthlyReport();

    const handleQuickRange = React.useCallback((count: number) => {
        if (!team) return;
        const months = lastNFullMonths(count);
        const start = months[0];
        const end = months[months.length - 1];
        const key = ['mr', team, start, end, pyi, oi, pye, oe].join('|');
        const qs = new URLSearchParams({ key, team, start, end, pyi, oi, pye, oe });
        router.push(`/finances/reports/monthly/view?${qs.toString()}`);
    }, [team, pyi, oi, pye, oe, router]);

    if (loading) return (
        <Box sx={{
            p: 2
        }}><LoadingSpinner centered /></Box>
    );

    if (error) {
        const isBudgetMissing = error.code === 'report_budget_missing_for_years';
        const yearsMissing: number[] = error.meta?.yearsMissing ?? [];
        const yearsRequested: number[] = error.meta?.yearsRequested ?? [];

        return (
            <Box
                sx={{
                    maxWidth: 800,
                    mx: "auto",
                    p: 2
                }}>
                <Card variant="outlined" sx={{ borderColor: 'warning.light' }}>
                    <CardContent>
                        <Stack spacing={2}>
                            <Typography component="h1" variant="body1" sx={{
                                fontWeight: 700
                            }}>

                                {tr("Monthly Report")}
                            </Typography>

                            {isBudgetMissing ? (
                                <>
                                    <Alert severity="warning" sx={{ alignItems: 'flex-start' }}>
                                        <Box>
                                            <Typography
                                                sx={{
                                                    fontWeight: 700,
                                                    mb: 0.5
                                                }}>

                                                {tr("Yearly budget required for the selected range")}
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>

                                                {tr("We couldn’t generate the report because no yearly budget exists for:")}{' '}
                                                <b>{yearsMissing.length ? yearsMissing.join(', ') : tr("the selected years")}</b>.
                                            </Typography>
                                            {yearsRequested?.length > 0 && (
                                                <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.8 }}>

                                                    {tr("Years requested:")} {yearsRequested.join(', ')}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Alert>

                                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            component="a"
                                            href={CREATE_BUDGET_URL}
                                        >

                                            {tr("Create yearly budget")}
                                        </Button>
                                        <Button variant="outlined" color="inherit" onClick={() => history.back()}>

                                            {tr("Go back")}
                                        </Button>
                                    </Stack>
                                </>
                            ) : (
                                <>
                                    <Alert severity="error">
                                        <Typography
                                            sx={{
                                                fontWeight: 700,
                                                mb: 0.5
                                            }}>{tr("Couldn’t load the report")}</Typography>
                                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                            {error.message || tr("Please try again later.")}
                                        </Typography>
                                        <Typography variant="body2" sx={{ mt: 1, opacity: 0.75 }}>

                                            {tr("If this is because no yearly budget exists, would you like to")}{' '}
                                            <Button
                                                component="a"
                                                href={CREATE_BUDGET_URL}
                                                size="small"
                                                sx={{ textTransform: 'none', ml: 0.5 }}
                                            >

                                                {tr("create a budget")}
                                            </Button>
                                            ?
                                        </Typography>
                                    </Alert>
                                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                                        <Button variant="outlined" onClick={() => location.reload()}>

                                            {tr("Retry")}
                                        </Button>
                                        <Button variant="text" color="inherit" onClick={() => history.back()}>

                                            {tr("Go back")}
                                        </Button>
                                    </Stack>
                                </>
                            )}
                        </Stack>
                    </CardContent>
                </Card>
            </Box>
        );
    }

    if (!report) return (
        <Box sx={{
            p: 2
        }}><Typography>{tr("No report.")}</Typography></Box>
    );

    const monthButtonLabel = new Intl.DateTimeFormat(intlLocale(), {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
    });

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: "auto",
                p: 2
            }}>
            <Box sx={{ display: 'flex', flexFlow: 'row wrap', alignItems: 'center', gap: 1 }}>
                <Box sx={{ flex: '1 1 100%', minWidth: 0, width: '100%' }}>
                    <MonthlyReportHeader
                        onQuick={handleQuickRange}
                        activeMonths={report.endMonth === lastFullMonthISO() ? report.monthsCount : undefined}
                        showExplainer={showExplainer}
                        setShowExplainer={setShowExplainer}
                        showBuckets={showBuckets}
                        setShowBuckets={setShowBuckets}
                        collapseBase={collapseBase}
                        setCollapseBase={setCollapseBase}
                        hideDecimals={hideDecimals}
                        setHideDecimals={setHideDecimals}
                    />
                </Box>

                <Box component="nav" aria-label={tr("Monthly expense details")}
                    sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    {columnsForRange(report.startMonth, report.endMonth).map(({ key }) => (
                        <Button key={key} component={Link} size="small" variant="outlined" prefetch={false}
                            sx={{ textTransform: 'none' }}
                            href={`/finances/reports/monthly/view/${key}?${reportQuery}`}>
                            {monthButtonLabel.format(new Date(`${key}-01`))}
                        </Button>
                    ))}
                </Box>

                <Box sx={{ flex: '1 1 100%', minWidth: 0, width: '100%' }}>
                    <MonthlyReportExplainer
                        open={showExplainer}
                        startMonth={report.startMonth}
                        endMonth={report.endMonth}
                        monthsCount={report.monthsCount}
                        perYearIncome={pyi as any}
                        oneOffIncome={oi as any}
                        perYearExpense={pye as any}
                        oneOffExpense={oe as any}
                    />

                    {showBuckets && (
                        <Box sx={{ mb: 2 }}>
                            <MonthlyReportBucketsFromBudget
                                tree={tree as React.ComponentProps<typeof MonthlyReportBucketsFromBudget>['tree']}
                                reportExpenses={report.expenses}
                                monthsCount={report.monthsCount}
                                moneyFormatter={moneyFormatter}
                            />
                        </Box>
                    )}
                </Box>
            </Box>
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={{ xs: 0.5, md: 2 }}
                sx={{
                    mb: 2,
                    alignItems: { xs: 'flex-start', md: 'center' },
                    justifyContent: 'space-between',
                }}
            >
                <Typography variant="body2" sx={{ opacity: 0.85 }}>

                    {tr("Exp: €")}{moneyFormatter.format(report.totalBaseExpensesPerYear ?? 0)}  {tr("·&nbsp; Base (avg/m): €")}{moneyFormatter.format(report.averageTotalBaseExpensesPerMonth ?? 0)}
                    {report.monthlyIncomePerMonth != null && (
                        <>  {tr("· Avg M In: €")}{moneyFormatter.format(report.monthlyIncomePerMonth)}</>
                    )}
                </Typography>
            </Stack>
            <Box sx={{ m: 0, p: 0 }}>
                <MonthlyReportSummary report={report} moneyFormatter={moneyFormatter} />
                <MonthlyReportCharts report={report} collapseBase={collapseBase} moneyFormatter={moneyFormatter} />
                <MonthlyReportPivot report={report} moneyFormatter={moneyFormatter} />
            </Box>
        </Box>
    );
}
