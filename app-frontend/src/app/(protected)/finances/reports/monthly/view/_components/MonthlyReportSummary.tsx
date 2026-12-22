'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Paper, Typography, Link } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { kpis } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';

const slugify = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export function MonthlyReportSummary({ report, moneyFormatter }: { report: any; moneyFormatter: Intl.NumberFormat }) {
    const key2 = kpis(report);
    const fmt = (n: number) => `€${moneyFormatter.format(n)}`;

    const { categories, categoryById } = useFinances();

    const getFirstCategoryIdFromDisplayName = React.useCallback(
        (displayName?: string | null) =>
            displayName
                ? categories.find((c) => c.categoryDisplayName === displayName)?.categoryId ?? null
                : null,
        [categories]
    );

    const colorForCategory = React.useCallback(
        (categoryId?: string | null) =>
            categoryId ? categoryById[categoryId]?.effectiveHexColor ?? undefined : undefined,
        [categoryById]
    );

    const topCat = key2.biggestCategory || '';
    const topCatId = getFirstCategoryIdFromDisplayName(topCat);
    const topCatColor = colorForCategory(topCatId);
    const topCatHref = topCat ? `#cat-${slugify(topCat)}` : undefined;

    const toneColor = (tone?: string, theme?: any) => {
        switch (tone) {
            case 'income':
            case 'netPos':
                return theme.palette.success.main;
            case 'expense':
            case 'netNeg':
                return theme.palette.error.main;
            case 'avg':
                return theme.palette.warning.main;
            case 'highlight':
                return theme.palette.primary.main;
            default:
                return theme.palette.grey[400];
        }
    };

    const items = [
        { label: tr("Income (total)"), value: fmt(key2.totalIncome), tone: 'income' as const },
        { label: tr("Expenses (total)"), value: fmt(key2.totalExpenses), tone: 'expense' as const },
        { label: tr("Net"), value: fmt(key2.net), tone: key2.net >= 0 ? ('netPos' as const) : ('netNeg' as const) },
        { label: tr("Avg income / mo"), value: fmt(key2.avgIncomePerMonth), tone: 'neutral' as const },
        { label: tr("Avg expense / mo"), value: fmt(key2.avgExpensePerMonth), tone: 'neutral' as const },
        { label: tr("Top category"), value: topCat || '—', tone: 'neutral' as const, isTopCategory: true },
        { label: tr("Biggest month"), value: key2.biggestMonth, tone: 'neutral' as const },
    ];

    return (
        <Box
            sx={{
                mb: 2,
                display: 'grid',
                gap: 1,
                gridTemplateColumns: {
                    xs: 'repeat(3, 1fr)',
                    sm: 'repeat(3, 1fr)',
                    md: 'repeat(7, minmax(0, 1fr))',
                },
                alignItems: 'stretch',
            }}
        >
            {items.map((it) => (
                <Paper
                    key={it.label}
                    variant="outlined"
                    sx={(theme) => {
                        const base =
                            it.isTopCategory && topCat && topCatHref ? topCatColor : toneColor(it.tone, theme);
                        return {
                            p: 0.5,
                            minWidth: 0,
                            backgroundColor: alpha(base || theme.palette.divider, 0.15),
                            border: `1px solid ${alpha(base || theme.palette.divider, 0.4)}`,
                            color: theme.palette.text.primary,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            height: '100%',
                        };
                    }}
                >
                    <Typography sx={{ fontSize: 12, opacity: 0.75 }}>{it.label}</Typography>

                    {it.isTopCategory && topCat && topCatHref ? (
                        <Link
                            href={topCatHref}
                            underline="hover"
                            sx={{
                                color: "text.primary",
                                fontWeight: 700
                            }}>
                            {it.value}
                        </Link>
                    ) : (
                        <Typography
                            sx={{
                                color: "text.primary",
                                fontWeight: 700
                            }}>
                            {it.value}
                        </Typography>
                    )}
                </Paper>
            ))}
        </Box>
    );
}
