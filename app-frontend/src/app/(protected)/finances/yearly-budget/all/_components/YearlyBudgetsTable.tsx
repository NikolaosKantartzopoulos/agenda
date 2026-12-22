'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';

export type YearRow = {
    year: number;
    income: number;
    expense: number;
    net: number;
};

export default function YearlyBudgetsTable({
                                               rows,
                                               onOpenYear,
                                           }: {
    rows: YearRow[];
    onOpenYear: (year: number) => void;
}) {
    if (!rows.length) {
        return <Alert severity="info">{tr("No yearly budgets found.")}</Alert>;
    }

    return (
        <TableContainer>
            <Table size="small" sx={{ '& th': { fontWeight: 600 } }}>
                <TableHead>
                    <TableRow>
                        <TableCell>{tr("Year")}</TableCell>
                        <TableCell align="right">{tr("Income")}</TableCell>
                        <TableCell align="right">{tr("Expenses")}</TableCell>
                        <TableCell align="right">{tr("Net")}</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((r) => (
                        <TableRow
                            key={r.year}
                            hover
                            sx={{ cursor: 'pointer' }}
                            onClick={() => onOpenYear(r.year)}
                        >
                            <TableCell component="th" scope="row">
                                <Chip size="small" label={r.year} variant="outlined" />
                            </TableCell>
                            <TableCell align="right">{formatMoney(r.income)}</TableCell>
                            <TableCell align="right">{formatMoney(-Math.abs(r.expense))}</TableCell>
                            <TableCell align="right">
                                <Typography component="span" color={r.net >= 0 ? 'success.main' : 'error.main'}>
                                    {formatMoney(r.net)}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

function formatMoney(n: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 2,
        }).format(n);
    } catch {
        return `${(n ?? 0).toFixed(2)}`;
    }
}
