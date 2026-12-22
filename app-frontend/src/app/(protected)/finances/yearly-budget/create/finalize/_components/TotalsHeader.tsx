'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';

export default function TotalsHeader({ income, expense, net }: { income: number; expense: number; net: number }) {
    const fmt = (n: number) =>
        new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n);

    return (
        <Card variant="outlined">
            <CardContent>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{
                        gap: 1,
                        alignItems: { xs: 'flex-start', sm: 'center' }
                    }}>
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1,
                            alignItems: "center"
                        }}>
                        <Typography variant="body2" sx={{ opacity: 0.75 }}>{tr("Income:")}</Typography>
                        <Chip size="small" color="success" variant="outlined" label={fmt(income)} />
                    </Stack>
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1,
                            alignItems: "center"
                        }}>
                        <Typography variant="body2" sx={{ opacity: 0.75 }}>{tr("Expense:")}</Typography>
                        <Chip size="small" color="default" variant="outlined" label={fmt(expense)} />
                    </Stack>
                    <Stack
                        direction="row"
                        sx={{
                            gap: 1,
                            alignItems: "center"
                        }}>
                        <Typography variant="body2" sx={{ opacity: 0.75 }}>{tr("Net:")}</Typography>
                        <Chip size="small" color={net >= 0 ? 'success' : 'error'} variant="filled" label={fmt(net)} />
                    </Stack>
                </Stack>
            </CardContent>
        </Card>
    );
}
