import { Box, darken, FormControlLabel, lighten, Paper, Stack, Switch, useTheme } from '@mui/material';
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    type ChartOptions,
} from 'chart.js';
import { Bar, Line } from '@/components/AppChart';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';
import { formatDate } from '@/lib/ui/formatDateTime';
import type { TreasuryMatrixDto } from '../../../_types/treasury-types';
import { treasuryBalanceBands } from './treasuryBalanceBands';

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Title, Tooltip);

const panelSx = { position: 'relative', minWidth: 0, p: { xs: 1, sm: 2 } } as const;
const viewportPanelHeight = `calc(100dvh - ${NAVBAR_HEIGHT}px)`;

export default function TreasuryGraphs({ data, fullHeight }: { data: TreasuryMatrixDto; fullHeight: boolean }) {
    const { palette } = useTheme();
    const [showAccountLines, setShowAccountLines] = useStoredBooleanPreference(
        PREF_KEYS.financesTreasuryGraphShowAccountLines,
        true,
    );
    const [fillColors, setFillColors] = useStoredBooleanPreference(PREF_KEYS.financesTreasuryGraphFillColors, false);
    const isYearly = data.mode === 'YEARLY_AVERAGES';
    const rows = [...data.rows].sort((a, b) => isYearly
        ? (a.keyYear ?? 0) - (b.keyYear ?? 0)
        : (a.keyDate ?? '').localeCompare(b.keyDate ?? ''));
    const labels = rows.map((row) => isYearly
        ? tr("{0} (avg)", [row.keyYear])
        : formatDate(row.keyDate, { showDayOfWeek: false }));
    const totals = rows.map((row) => Number(row.rowTotal ?? 0));
    const accounts = data.columns.map((column, index) => ({
        id: column.accountId,
        label: column.displayName,
        color: `hsl(${(218 + index * 137.508) % 360}, 64%, ${palette.mode === 'dark' ? 65 : 42}%)`,
        values: rows.map((row) => Number(row.valuesByAccount?.[column.accountId] ?? 0)),
    }));
    const accountDatasets = accounts.map(({ id, label, color, values }) => ({
        id,
        label,
        data: values,
        borderColor: color,
        backgroundColor: color,
        pointRadius: 2,
    }));
    const topAccountDatasets = showAccountLines
        ? accountDatasets.map((dataset) => ({ ...dataset, borderDash: [6, 4] }))
        : [];
    const shadeFill = palette.mode === 'dark' ? darken : lighten;
    const topDatasets = [{
        id: 'total',
        label: tr("Total"),
        data: totals,
        borderColor: palette.primary.main,
        backgroundColor: palette.primary.main,
        borderWidth: 3,
        borderDash: [],
        order: fillColors ? 1 : -1,
    }, ...topAccountDatasets].map((dataset) => ({
        ...dataset,
        treasuryFillColor: fillColors ? shadeFill(dataset.borderColor, 0.55) : undefined,
    }));
    const latestAccounts = accounts
        .map(({ label, color, values }) => ({ label, color, value: values[rows.length - 1] }))
        .sort((a, b) => b.value - a.value);
    const totalChartHeight = Math.max(320, 280 + topAccountDatasets.length * 8);

    const currency = new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR' });
    const ticks = { color: palette.text.secondary, maxTicksLimit: 12 };
    const categories = { ticks, grid: { display: false } };
    const amounts = {
        ticks: { ...ticks, callback: (value: string | number) => currency.format(Number(value)) },
        grid: { color: palette.divider },
    };
    const chartTitle = (text: string) => ({ display: true, text, color: palette.text.primary });
    const lineOptions = (title: string, showLegend: boolean, beginAtZero = false): ChartOptions<'line'> => ({
        maintainAspectRatio: false,
        interaction: { mode: 'nearest', axis: 'xy', intersect: false },
        scales: { x: categories, y: { ...amounts, beginAtZero } },
        plugins: {
            title: chartTitle(title),
            legend: {
                display: showLegend,
                position: 'bottom',
                labels: {
                    color: palette.text.primary,
                    sort: (a, b) => (a.datasetIndex ?? 0) - (b.datasetIndex ?? 0),
                },
            },
            tooltip: {
                callbacks: {
                    label: ({ dataset, parsed }) => `${dataset.label}: ${currency.format(parsed.y ?? 0)}`,
                },
            },
        },
    });

    const totalTitle = isYearly ? tr("Total yearly average balance") : tr("Total balance over time");
    const accountsTitle = isYearly ? tr("Yearly average balance by account") : tr("Account balances over time");
    const latestTitle = tr("Balance by account · {0}", [labels[labels.length - 1]]);
    const latestOptions: ChartOptions<'bar'> = {
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
            x: { ...amounts, beginAtZero: true },
            y: { ...categories, ticks: { color: ticks.color } },
        },
        plugins: {
            title: chartTitle(latestTitle),
            legend: { display: false },
            tooltip: { callbacks: { label: ({ parsed }) => currency.format(parsed.x ?? 0) } },
        },
    };

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
            <Paper
                variant="outlined"
                sx={{
                    ...panelSx,
                    ...(fullHeight && {
                        minHeight: viewportPanelHeight,
                        display: 'grid',
                        gridTemplateRows: `auto minmax(${totalChartHeight}px, 1fr)`,
                    }),
                }}
            >
                <Stack direction="row" useFlexGap sx={{ justifyContent: 'center', flexWrap: 'wrap', columnGap: 2, mb: 1 }}>
                    <FormControlLabel
                        sx={{ m: 0 }}
                        label={tr("Show lines per account")}
                        control={
                            <Switch
                                size="small"
                                checked={showAccountLines}
                                onChange={(_, checked) => setShowAccountLines(checked)}
                            />
                        }
                    />
                    <FormControlLabel
                        sx={{ m: 0 }}
                        label={tr("Fill colors")}
                        control={
                            <Switch
                                size="small"
                                checked={fillColors}
                                onChange={(_, checked) => setFillColors(checked)}
                            />
                        }
                    />
                </Stack>
                <Box
                    sx={{
                        position: 'relative',
                        ...(fullHeight ? { contain: 'size' } : { height: totalChartHeight }),
                    }}
                >
                    <Line
                        role="img"
                        aria-label={totalTitle}
                        datasetIdKey="id"
                        data={{ labels, datasets: topDatasets }}
                        options={lineOptions(totalTitle, topAccountDatasets.length > 0, fillColors)}
                        plugins={[treasuryBalanceBands]}
                    />
                </Box>
            </Paper>
            {accounts.length > 0 && rows.length > 1 && (
                <Paper
                    variant="outlined"
                    sx={{
                        ...panelSx,
                        height: Math.max(360, 280 + accounts.length * 8),
                        minHeight: fullHeight ? viewportPanelHeight : undefined,
                    }}
                >
                    <Line
                        role="img"
                        aria-label={accountsTitle}
                        datasetIdKey="id"
                        data={{ labels, datasets: accountDatasets }}
                        options={lineOptions(accountsTitle, true)}
                    />
                </Paper>
            )}
            {latestAccounts.length > 0 && (
                <Paper
                    variant="outlined"
                    sx={{
                        ...panelSx,
                        height: Math.max(240, 85 + latestAccounts.length * 28),
                        minHeight: fullHeight ? viewportPanelHeight : undefined,
                    }}
                >
                    <Bar
                        role="img"
                        aria-label={latestTitle}
                        data={{
                            labels: latestAccounts.map(({ label }) => label),
                            datasets: [{
                                data: latestAccounts.map(({ value }) => value),
                                backgroundColor: latestAccounts.map(({ color }) => color),
                            }],
                        }}
                        options={latestOptions}
                    />
                </Paper>
            )}
        </Box>
    );
}
