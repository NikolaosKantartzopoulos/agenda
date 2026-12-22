'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
    Title,
    ChartOptions,
} from 'chart.js';
import { Bar } from '@/components/AppChart';
import { ratioToTone } from '@/lib/ratioColors';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title);

type Row = {
    budgetEntryId: string;
    categoryId: string | null;
    subcategoryId: string | null;
    username?: string | null;
    categoryName: string;
    subcategoryName: string;
    expectedYearlyAccordingToBudget: number | null | undefined;
    projectedYearlyAccordingToBudget: number | null | undefined;
};

type Props = {
    rows: Row[];
    sortBy?: 'expected' | 'ratio';
};

const euro = (n: number) =>
    n.toLocaleString(intlLocale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 });

// add alpha to hex like #rrggbb -> rgba(r,g,b,a)
function withAlpha(hexOrRgb: string | null | undefined, alpha: number) {
    if (!hexOrRgb) return `rgba(0,0,0,${alpha})`;
    if (hexOrRgb.startsWith('#')) {
        const hash = hexOrRgb.replace('#', '');
        const row = parseInt(hash.slice(0, 2), 16);
        const group = parseInt(hash.slice(2, 4), 16);
        const item = parseInt(hash.slice(4, 6), 16);
        return `rgba(${row}, ${group}, ${item}, ${alpha})`;
    }
    return hexOrRgb; // let ChartJS handle it
}

export default function CompareBarChart({ rows, sortBy = 'expected' }: Props) {
    const { categoryById } = useFinances();

    const {
        labels,
        expected,
        projected,
        expectedColors,
        projectedColors,
    } = React.useMemo(() => {
        const copy = [...rows];

        // precompute metrics
        const metrics = copy.map((r) => {
            const exp = Number(r.expectedYearlyAccordingToBudget ?? 0);
            const proj = Number(r.projectedYearlyAccordingToBudget ?? 0);
            const ratio = exp > 0 ? proj / exp : (proj > 0 ? Infinity : 1);
            const label = r.subcategoryName;

            // pull category effective color from context (fallback to undefined)
            const catColor =
                (r.categoryId ? categoryById[r.categoryId]?.effectiveHexColor : undefined) ?? undefined;

            return { r, exp, proj, ratio, label, catColor };
        });

        // sort by requested criterion (stable-ish tie-breakers)
        metrics.sort((a, b) => {
            if (sortBy === 'ratio') {
                const ra = Number.isFinite(a.ratio) ? a.ratio : -Infinity;
                const rb = Number.isFinite(b.ratio) ? b.ratio : -Infinity;
                if (rb !== ra) return rb - ra; // ratio desc
                if (b.exp !== a.exp) return b.exp - a.exp; // then expected desc
                return a.label.localeCompare(b.label);
            } else {
                if (b.exp !== a.exp) return b.exp - a.exp; // expected desc
                const ra = Number.isFinite(a.ratio) ? a.ratio : -Infinity;
                const rb = Number.isFinite(b.ratio) ? b.ratio : -Infinity;
                if (rb !== ra) return rb - ra; // then ratio desc
                return a.label.localeCompare(b.label);
            }
        });

        const labels = metrics.map((m) => m.label);
        const expected = metrics.map((m) => m.exp);
        const projected = metrics.map((m) => m.proj);

        // expected: category color but faint
        const expectedColors = metrics.map((m) => withAlpha(m.catColor, 0.12));

        // projected: gradient via ratioToTone().solid
        const projectedColors = metrics.map((m) => ratioToTone(m.ratio).solid);

        return { labels, expected, projected, expectedColors, projectedColors };
    }, [rows, sortBy, categoryById]);

    if (!rows?.length) {
        return (
            <Card variant="outlined">
                <CardContent>
                    <Typography
                        variant="subtitle2"
                        sx={{
                            fontWeight: 700,
                            mb: 1
                        }}>

                        {tr("Expected vs Projected (annualized)")}
                    </Typography>
                    <Box sx={{
                        color: "text.secondary"
                    }}>{tr("No data for the selected range.")}</Box>
                </CardContent>
            </Card>
        );
    }

    const data = {
        labels,
        datasets: [
            {
                label: tr("Expected / year"),
                data: expected,
                backgroundColor: expectedColors,
                borderColor: expectedColors,
                borderWidth: 1,
            },
            {
                label: tr("Projected / year"),
                data: projected,
                backgroundColor: projectedColors,
                borderColor: projectedColors,
                borderWidth: 1,
            },
        ],
    };

    const options: ChartOptions<'bar'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: { display: false, text: '' },
            legend: { position: 'top' },
            tooltip: {
                callbacks: {
                    label: (ctx) => {
                        const val = typeof ctx.parsed.y === 'number' ? ctx.parsed.y : 0;
                        return `${ctx.dataset.label}: ${euro(val)}`;
                    },
                },
            },
        },
        layout: { padding: { top: 8, right: 16, bottom: 0, left: 8 } },
        scales: {
            x: {
                ticks: {
                    maxRotation: 60,
                    minRotation: 30,
                    callback: function (val) {
                        const label = (this.getLabelForValue as any)(val) as string;
                        return label.length > 40 ? `${label.slice(0, 37)}…` : label;
                    },
                },
            },
            y: {
                ticks: {
                    callback: (value) => euro(Number(value)),
                },
            },
        },
    };

    return (
        <Card variant="outlined">
            <CardContent>
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontWeight: 700,
                        mb: 2
                    }}>

                    {tr("Expected vs Projected (annualized)")}
                </Typography>
                <div style={{ width: '100%', height: 420 }}>
                    <Bar data={data} options={options} />
                </div>
            </CardContent>
        </Card>
    );
}
