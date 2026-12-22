'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Bar, Line } from '@/components/AppChart';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend, Title,
} from 'chart.js';
import { Box, Stack, Button, ButtonGroup, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { formatMonthYearShort } from '@/i18n/formatters';
import { useMeContext } from '@/contexts/me-context';
import { getMonthlyExpensesAnalytics } from '@/app/(protected)/finances/_api/analytics-api';
import { lastNFullMonths } from '@/lib/month-helpers';
import { asChartData, asChartOptions } from '@/lib/chartjs';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

const CHART_MODES = ['bar', 'line'] as const;

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend, Title);

type Dto = {
    expenses: Array<{
        monthNumber: number;     // 1..12
        monthName: string;       // e.g. "JANUARY"
        category: string;
        subcategory: string;     // “source”
        value: number;
    }>;
    totalBaseExpensesPerYear?: number | null;
    averageTotalBaseExpensesPerMonth?: number | null;
    monthlyIncomePerMonth?: number | null;
};


// Stable labels for the base-expenses row (color + stack order)
const BASE_CATEGORY = tr("Base expenses");
const BASE_SOURCE   = tr("Budget");
const BASE_COLOR_HEX = '#374151'; // slate-700 dark gray (bars + border)

export default function MonthlyExpensesPage() {
    const { activeTeamId } = useMeContext();
    const [months, setMonths] = React.useState(6);
    const [mode, setMode] = useStoredEnumPreference<'bar' | 'line'>(
        PREF_KEYS.financesMonthlyExpensesChartMode,
        'bar',
        CHART_MODES,
    );
    const [data, setData] = React.useState<Dto | null>(null);
    const [loading, setLoading] = React.useState(false);

    React.useEffect(() => {
        if (!activeTeamId) return;
        const ac = new AbortController();
        (async () => {
            try {
                setLoading(true);
                setData(await getMonthlyExpensesAnalytics(months, { signal: ac.signal }));
            } catch (e) {
                if ((e as any)?.name !== 'AbortError') console.error(e);
            } finally {
                setLoading(false);
            }
        })();
        return () => ac.abort();
    }, [activeTeamId, months]);

    const monthLabels = React.useMemo(
        () => lastNFullMonths(months).map((iso) => formatMonthYearShort(iso)),
        [months]
    );

    const monthIndexByNumber = React.useMemo(() => {
        const member = new Map<number, number>();
        lastNFullMonths(months).forEach((iso, i) => member.set(Number(iso.split('-')[1]), i));
        return member;
    }, [months]);

    // Stack by category; base expenses dataset first so it sits at the bottom
    const chartData = React.useMemo(() => {
        const rows = data?.expenses ?? [];
        // category -> number[] per month
        const byCat = new Map<string, number[]>();
        for (const row2 of rows) {
            if (!byCat.has(row2.category)) byCat.set(row2.category, Array(monthLabels.length).fill(0));
        }
        for (const row3 of rows) {
            const idx = monthIndexByNumber.get(row3.monthNumber);
            if (idx == null) continue;
            byCat.get(row3.category)![idx] += Number(row3.value || 0);
        }

        const datasets = [...byCat.entries()].map(([cat, arr]) => {
            const isBase = cat === BASE_CATEGORY;
            const color  = isBase ? BASE_COLOR_HEX : colorFromString(cat);
            return {
                type: 'bar' as const,
                label: cat,
                data: arr,
                backgroundColor: isBase ? hexA(color, 0.85) : hexA(color, 0.45), // base a bit heavier
                borderColor: color,
                borderWidth: 1,
                stack: 'total',
                // Order: base goes first so it sits at the bottom of the stack
                order: isBase ? 0 : 1,
            };
        });

        // Also explicitly move base dataset to the front (in case order alone isn't enough)
        datasets.sort((a, b) => (a.label === BASE_CATEGORY ? -1 : 0) - (b.label === BASE_CATEGORY ? -1 : 0));

        return { labels: monthLabels, datasets };
    }, [data, monthLabels, monthIndexByNumber]);

    // Income baseline line — omitted when the backend does not return it
    const baselineDataset = React.useMemo(() => {
        const income = data?.monthlyIncomePerMonth ?? null;
        if (income == null) return null;
        return {
            type: 'line' as const,
            label: tr("Avg Monthly Income"),
            data: monthLabels.map(() => income),
            borderColor: '#111827',
            borderWidth: 2,
            borderDash: [6, 6],
            pointRadius: 0,
            fill: false,
            yAxisID: 'y',
            order: 999,
        };
    }, [data, monthLabels]);

    const commonOptions = React.useMemo(() => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: true, text: tr("Monthly Expenses (last {0} full months)", [months]) },
            legend: { position: 'top', labels: { boxWidth: 12 } },
            tooltip: {
                callbacks: {
                    label: (ctx: any) => {
                        const value2 = ctx.parsed?.y ?? 0;
                        return `${ctx.dataset.label}: €${Number(value2).toLocaleString(intlLocale())}`;
                    },
                    footer: (items: any[]) => {
                        const sum = items.reduce((acc, i) => acc + (i.parsed?.y ?? 0), 0);
                        return tr("Total: €{0}", [sum.toLocaleString(intlLocale())]);
                    },
                },
            },
        },
        interaction: { mode: 'index' as const, intersect: false },
        scales: {
            x: { stacked: true },
            y: { stacked: true, beginAtZero: true, ticks: { callback: (v: number) => `€${Number(v).toLocaleString(intlLocale())}` } },
        },
    }), [months]);

    const lineData = React.useMemo(() => {
        const base = clone(chartData);
        base.datasets = base.datasets.map((ds: any) => ({
            ...ds,
            type: 'line',
            fill: true,
            borderWidth: 2,
            pointRadius: 2,
            tension: 0.2,
            backgroundColor: toRgba(ds.borderColor, 0.2),
        }));
        return base;
    }, [chartData]);

    const barDataWithBaseline  = React.useMemo(
        () => baselineDataset ? ({ labels: chartData.labels, datasets: [...chartData.datasets, baselineDataset] }) : chartData,
        [chartData, baselineDataset]
    );
    const lineDataWithBaseline = React.useMemo(
        () => baselineDataset ? ({ labels: lineData.labels, datasets: [...lineData.datasets, baselineDataset] }) : lineData,
        [lineData, baselineDataset]
    );

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: "auto",
                p: 2
            }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{
                    gap: 1,
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: "space-between"
                }}>
                <Typography component="h1" variant="body1" sx={{
                    fontWeight: 700
                }}>{tr("Monthly Expenses")}</Typography>
                <Stack
                    direction="row"
                    sx={{
                        gap: 1,
                        flexWrap: "wrap",
                        alignItems: "center"
                    }}>
                    <ButtonGroup size="small" variant="outlined">
                        {[3,6,9,12].map(m => (
                            <Button key={m} onClick={() => setMonths(m)} variant={months===m ? 'contained':'outlined'}>{m}</Button>
                        ))}
                        <Button disabled sx={{ pointerEvents:'none' }}>{tr("months")}</Button>
                    </ButtonGroup>
                    <ToggleButtonGroup size="small" value={mode} exclusive onChange={(_,v)=>v && setMode(v)}>
                        <ToggleButton value="bar">{tr("Bars")}</ToggleButton>
                        <ToggleButton value="line">{tr("Lines")}</ToggleButton>
                    </ToggleButtonGroup>
                </Stack>
            </Stack>
            <Box sx={{ height: 420, mt: 1 }}>
                {loading ? <LoadingSpinner centered /> :
                    mode === 'bar'
                        ? <Bar data={asChartData<'bar'>(barDataWithBaseline)} options={asChartOptions<'bar'>(commonOptions)} />
                        : <Line data={asChartData<'line'>(lineDataWithBaseline)} options={asChartOptions<'line'>(commonOptions)} />
                }
            </Box>
            {/* (Optional) show the new totals */}
            {(data?.totalBaseExpensesPerYear != null || data?.averageTotalBaseExpensesPerMonth != null) && (
                <Typography variant="body2" sx={{ mt: 1, opacity: 0.8 }}>

                    {tr("Base (year): €")}{Number(data?.totalBaseExpensesPerYear ?? 0).toLocaleString(intlLocale())}  {tr("· &nbsp;Base (avg / month): €")}{Number(data?.averageTotalBaseExpensesPerMonth ?? 0).toLocaleString(intlLocale())}
                </Typography>
            )}
        </Box>
    );
}

/* helpers */
function colorFromString(subcategory2: string) {
    let hash = 0; for (let index2=0;index2<subcategory2.length;index2++) hash = (hash<<5)-hash + subcategory2.charCodeAt(index2);
    const hue = Math.abs(hash)%360;
    return hslToHex(hue, 65, 45);
}
function hslToHex(hash2:number,subcategory3:number,label2:number){
    subcategory3/=100; label2/=100;
    const category2=(1-Math.abs(2*label2-1))*subcategory3;
    const item=category2*(1-Math.abs((hash2/60)%2-1));
    const member2=label2-category2/2;
    const [row4,group,item2]=hash2<60?[category2,item,0]:hash2<120?[item,category2,0]:hash2<180?[0,category2,item]:hash2<240?[0,item,category2]:hash2<300?[item,0,category2]:[category2,0,item];
    const to2=(n:number)=>Math.round((n+member2)*255).toString(16).padStart(2,'0');
    return `#${to2(row4)}${to2(group)}${to2(item2)}`;
}
function hexA(hex:string, item3:number){ return toRgba(hex,item3); }
function toRgba(hex:string, item4=1){
    const member3 = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if(!member3) return hex;
    const row5=parseInt(member3[1],16), group2=parseInt(member3[2],16), item5=parseInt(member3[3],16);
    return `rgba(${row5}, ${group2}, ${item5}, ${item4})`;
}
function clone<T>(item6:T):T { return typeof structuredClone==='function' ? structuredClone(item6) : JSON.parse(JSON.stringify(item6)); }
