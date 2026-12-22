'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Card, CardActionArea, CardContent, Stack, Typography, Chip, Box } from '@mui/material';

export type YearRow = {
    year: number;
    income: number;
    expense: number;
    net: number;
};

export default function YearlyBudgetsListMobile({
                                                    rows,
                                                    onOpenYear,
                                                }: {
    rows: YearRow[];
    onOpenYear: (year: number) => void;
}) {
    if (!rows || rows.length === 0) {
        return <Typography variant="body2" sx={{ opacity: 0.8 }}>{tr("No yearly budgets found.")}</Typography>;
    }

    return (
        <Stack spacing={1.25}>
            {rows.map((r) => (
                <Card key={r.year} variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardActionArea onClick={() => onOpenYear(r.year)}>
                        <CardContent sx={{ p: 1.25 }}>
                            <Stack direction="row" spacing={1} sx={{
                                alignItems: "center"
                            }}>
                                <Typography variant="body1" sx={{ mr: 0.5 }}>{r.year}</Typography>
                                <Box sx={{ flex: 1 }} />
                                <Chip
                                    size="small"
                                    label={tr("Net {0}", [formatMoney(r.net)])}
                                    color={r.net >= 0 ? 'success' : 'error'}
                                    variant="outlined"
                                />
                            </Stack>

                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip size="small" label={tr("Income {0}", [formatMoney(r.income)])} color="success" variant="outlined" />
                                <Chip size="small" label={tr("Expense {0}", [formatMoney(r.expense)])} color="default" variant="outlined" />
                            </Stack>
                        </CardContent>
                    </CardActionArea>
                </Card>
            ))}
        </Stack>
    );
}

function formatMoney(n: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
    } catch {
        return `${Math.round(n)}`;
    }
}
