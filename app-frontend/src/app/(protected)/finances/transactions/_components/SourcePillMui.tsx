'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Checkbox, Link, Stack, Typography, Paper } from '@mui/material';
import { ratioToHue } from '@/lib/ratioColors';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';

type Props = {
    subcategoryLabel: string;
    fromDate: string;
    expected: number;
    categoryId: string;
    projected: number;
    ratio?: number | null;
    expectedLink?: string;
    sourceId: string;
    actualLink?: string;
    checked: boolean;              // ← required
    onToggle: () => void;          // ← required
    disableCheckbox?: boolean;
};

const euro0 = (n: number) =>
    n.toLocaleString(intlLocale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const metricValueSx = {
    display: 'block',
    px: 0.75,
    py: 0.5,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 0.75,
    bgcolor: 'background.paper',
    color: 'text.primary',
    fontSize: '1rem',
    fontWeight: 700,
    overflowWrap: 'anywhere',
} as const;

export default function SourcePillMui({
                                          subcategoryLabel, expected, projected, fromDate, expectedLink, categoryId,
                                          checked, onToggle, disableCheckbox = false
                                      }: Props) {
    const { subcategories } = useFinances();

    // Resolve first subcategoryId by display name.
    // Prefer a match under the provided categoryId; otherwise fall back to any match.
    const getFirstSubcategoryIdFromDisplayName = React.useCallback((label?: string | null) => {
        if (!label) return '';
        const norm = (s: string) => s.trim().toLowerCase();
        const wanted = norm(label);

        // First, try within the given category
        const withinCat = subcategories.find(
            s => s.categoryId === categoryId && norm(s.subcategoryDisplayName) === wanted
        );
        if (withinCat) return withinCat.subcategoryId;

        // Fallback: any category
        const any = subcategories.find(s => norm(s.subcategoryDisplayName) === wanted);
        return any?.subcategoryId ?? '';
    }, [categoryId, subcategories]);

    const baseRatio = Number(expected) > 0
        ? Number(projected) / Number(expected)
        : (Number(projected) > 0 ? Infinity : 1);
    const hasBudget = Number(expected) > 0;
    const hue = ratioToHue(Number.isFinite(baseRatio) ? baseRatio : 2);
    const budgetLabel = hasBudget
        ? tr("{0}% of budget", [Math.round(baseRatio * 100).toLocaleString(intlLocale())])
        : projected > 0 ? tr("No budget set") : tr("No projection or budget");

    const subcatId = getFirstSubcategoryIdFromDisplayName(subcategoryLabel);

    return (
        <Paper
            variant="outlined"
            sx={(theme) => ({
                p: 1.5,
                borderRadius: 2.5,
                minWidth: 0,
                color: 'text.primary',
                backgroundImage: 'none',
                bgcolor: 'background.paper',
                borderColor: 'divider',
                borderLeft: '4px solid',
                borderLeftColor: hasBudget || projected > 0 ? `hsl(${hue}, 65%, 36%)` : 'divider',
                transition: 'border-color 150ms ease, box-shadow 150ms ease',
                '&:hover': { boxShadow: theme.shadows[2] },
                ...theme.applyStyles('dark', {
                    borderLeftColor: hasBudget || projected > 0 ? `hsl(${hue}, 65%, 62%)` : 'divider',
                }),
            })}
        >
            <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, flex: 1, minWidth: 0, overflowWrap: 'anywhere', pt: 0.25 }}>
                    {subcategoryLabel}
                </Typography>
                {!disableCheckbox && (
                    <Checkbox
                        checked={checked}
                        onChange={(e) => { e.stopPropagation(); onToggle(); }}
                        size="small"
                        slotProps={{ input: { 'aria-label': tr("Include {0} in chart", [subcategoryLabel]) } }}
                        sx={{ p: 0.25, mt: -0.25, mr: -0.25 }}
                    />
                )}
            </Stack>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                overflow: 'hidden',
                fontVariantNumeric: 'tabular-nums',
                textAlign: 'center',
                '& > .MuiStack-root': {
                    minWidth: 0,
                    p: 0.75,
                    gap: 0.5,
                },
                '& > .MuiStack-root + .MuiStack-root': {
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                },
            }}>
                <Stack sx={(theme) => ({
                    bgcolor: hasBudget || projected > 0 ? `hsl(${hue}, 55%, 94%)` : 'action.hover',
                    ...theme.applyStyles('dark', {
                        bgcolor: hasBudget || projected > 0 ? `hsl(${hue}, 25%, 18%)` : 'action.hover',
                    }),
                })}>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{tr("Projected")}</Typography>
                    <Link
                        href={`/finances/transactions/ongoing/all?dateFrom=${fromDate}&categoryId=${categoryId}&subcategoryId=${subcatId}&sortBy=date&sortDir=desc`}
                        underline="hover"
                        aria-label={tr("{0} projected {1}", [subcategoryLabel, euro0(projected)])}
                        sx={metricValueSx}
                    >
                        {euro0(projected)}
                    </Link>
                </Stack>
                <Stack sx={(theme) => ({
                    bgcolor: '#e3f2fd',
                    ...theme.applyStyles('dark', { bgcolor: '#172b3a' }),
                })}>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{tr("Expected")}</Typography>
                    {expectedLink
                        ? <Link href={expectedLink} underline="hover" aria-label={tr("{0} expected {1}", [subcategoryLabel, euro0(expected)])} sx={metricValueSx}>{euro0(expected)}</Link>
                        : <Typography sx={metricValueSx}>{euro0(expected)}</Typography>}
                </Stack>
            </Box>
            <Box sx={(theme) => ({
                mt: 1.25,
                px: 1,
                py: 0.5,
                borderRadius: 1,
                bgcolor: hasBudget || projected > 0 ? `hsl(${hue}, 55%, 94%)` : 'action.hover',
                color: hasBudget || projected > 0 ? `hsl(${hue}, 65%, 24%)` : 'text.secondary',
                ...theme.applyStyles('dark', {
                    bgcolor: hasBudget || projected > 0 ? `hsl(${hue}, 25%, 18%)` : 'action.hover',
                    color: hasBudget || projected > 0 ? `hsl(${hue}, 65%, 76%)` : 'text.secondary',
                }),
            })}>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>{budgetLabel}</Typography>
            </Box>
        </Paper>
    );
}
