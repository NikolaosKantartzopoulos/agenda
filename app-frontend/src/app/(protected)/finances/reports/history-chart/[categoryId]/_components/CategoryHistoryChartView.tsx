'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import Link from 'next/link';
import { Alert, Box, Breadcrumbs, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { Line } from '@/components/AppChart';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { asChartOptions } from '@/lib/chartjs';
import { lineChartOptions } from '../_utils/categoryHistoryChart';
import type { useCategoryHistoryChart } from '../_hooks/useCategoryHistoryChart';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip, Legend, Filler);

type Vm = ReturnType<typeof useCategoryHistoryChart>;

const euroTick = (v: string | number) =>
    `€${Number(v).toLocaleString(intlLocale(), { maximumFractionDigits: 0 })}`;

export default function CategoryHistoryChartView(vm: Vm) {
    if (!vm.categoryId) {
        return (
            <Box
                sx={{
                    maxWidth: 720,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error">{tr("Missing category.")}</Alert>
            </Box>
        );
    }

    if (vm.error) {
        return (
            <Box
                sx={{
                    maxWidth: 720,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {vm.error.message || tr("Could not load report data.")}
                </Alert>
                <Button component={Link} href={vm.backHref} variant="outlined">

                    {tr("Back to monthly report")}
                </Button>
            </Box>
        );
    }

    if (!vm.report) {
        return (
            <Box
                sx={{
                    maxWidth: 720,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="warning" sx={{ mb: 2 }}>

                    {tr("No report data. Open this chart from the monthly report so the same period and policies apply.")}
                </Alert>
                <Button component={Link} href={vm.backHref} variant="outlined">

                    {tr("Back to monthly report")}
                </Button>
            </Box>
        );
    }

    if (!vm.categoryMeta) {
        return (
            <Box
                sx={{
                    maxWidth: 720,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="warning" sx={{ mb: 2 }}>

                    {tr("Unknown category id")} <code>{vm.categoryId}</code>.
                </Alert>
                <Button component={Link} href={vm.backHref} variant="outlined">

                    {tr("Back to monthly report")}
                </Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 1100,
                mx: "auto",
                p: 2
            }}>
            <Stack spacing={2}>
                <Breadcrumbs aria-label="breadcrumb">
                    <Button component={Link} href={vm.backHref} size="small" sx={{ textTransform: 'none' }}>

                        {tr("Monthly report")}
                    </Button>
                    <Typography variant="body2" sx={{
                        color: "text.primary"
                    }}>{tr("History chart")}</Typography>
                </Breadcrumbs>

                <Box>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: 700,
                            color: vm.categoryMeta.effectiveHexColor ?? 'text.primary'
                        }}>
                        {vm.categoryDisplayName}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        {vm.report.startMonth} → {vm.report.endMonth}  {tr("· euros per month")}
                    </Typography>
                </Box>

                {vm.chartProps.empty ? (
                    <Card variant="outlined">
                        <CardContent>
                            <Typography>{tr("No expense rows for this category in the selected period.")}</Typography>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <Box sx={{ height: 420, width: '100%' }}>
                            <Line
                                data={{
                                    labels: vm.chartProps.labels,
                                    datasets: vm.chartProps.datasets,
                                }}
                                options={asChartOptions<'line'>(lineChartOptions(tr("Amount per month by subcategory"), euroTick))}
                            />
                        </Box>

                        {vm.userChartProps && !vm.userChartProps.empty ? (
                            <Stack spacing={0.75}>
                                <Typography variant="body2" sx={{ opacity: 0.75, maxWidth: 720 }}>

                                    {tr("By user: each month&apos;s subcategory total is split across budget entries using absolute annual amounts as weights, then combined by tied user. Untied entries count as Other.")}
                                </Typography>
                                <Box sx={{ height: 420, width: '100%' }}>
                                    <Line
                                        data={{
                                            labels: vm.userChartProps.labels,
                                            datasets: vm.userChartProps.datasets,
                                        }}
                                        options={asChartOptions<'line'>(lineChartOptions(tr("Amount per month by tied user (estimated)"), euroTick))}
                                    />
                                </Box>
                            </Stack>
                        ) : null}
                    </>
                )}
            </Stack>
        </Box>
    );
}
