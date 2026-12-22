'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';

export default function CategoryHeader({
                                           name,
                                           tx,
                                           total,
                                           hexColor,
                                       }: {
    name: string;
    tx: 'INCOME' | 'EXPENSE';
    total: number;
    hexColor?: string;
}) {
    const fmt = (n: number) =>
        new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n);

    return (
        <Stack direction="row" spacing={1} sx={{
            alignItems: "center"
        }}>
            {hexColor ? (
                <Box
                    sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '2px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: hexColor,
                    }}
                />
            ) : null}
            <Typography variant="body1" sx={{ mr: 1 }}>{name}</Typography>
            <Chip size="small" label={tx} color={tx === 'INCOME' ? 'success' : 'default'} variant="filled" />
            <Box sx={{ flex: 1 }} />
            <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
            }}>
                <Typography variant="body2" sx={{ opacity: 0.75 }}>{tr("Category total:")}</Typography>
                <Chip size="small" color="primary" variant="outlined" label={fmt(total)} />
            </Stack>
        </Stack>
    );
}
