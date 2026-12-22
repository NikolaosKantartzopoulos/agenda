'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import type { TreasuryMatrixDto } from '@/app/(protected)/finances/treasury/_hooks/useTreasuryLogic';
import { readableTextColor } from '@/lib/ui/contrast';
import {
    evenYearRowCellSx,
    isEvenCalendarYear,
    lightenHex,
    treasuryRowKey,
    type TreasuryViewMode,
} from '../_utils/treasuryViewHelpers';

type Props = {
    mode: TreasuryViewMode;
    data: TreasuryMatrixDto;
    maxTotal: number;
    getBarColor: (val: number) => string;
    onRowClick: (row: TreasuryMatrixDto['rows'][number]) => void;
};

export default function TreasuryMatrixTable({ mode, data, maxTotal, getBarColor, onRowClick }: Props) {
    return (
        <>
            {mode === 'DATES' && data.fromDate && data.toDate && (
                <Typography variant="body2" sx={{ opacity: 0.7 }}>

                    {tr("Range:")} <b>{formatDate(data.fromDate)}</b> → <b>{formatDate(data.toDate)}</b>
                </Typography>
            )}
            <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                {mode === 'DATES' ? tr("Date") : tr("Year")}
                            </TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}><b>{tr("Total")}</b></TableCell>
                            <TableCell sx={{ width: 220, minWidth: 220 }}>{tr("Graph")}</TableCell>
                            {data.columns.map((col) => (
                                <TableCell
                                    key={col.accountId}
                                    align="right"
                                    sx={{
                                        whiteSpace: 'nowrap',
                                        bgcolor: 'background.paper',
                                        backgroundImage: col.ownerPrimaryColorHex
                                            ? `linear-gradient(${lightenHex(col.ownerPrimaryColorHex, 0.12)}, ${lightenHex(col.ownerPrimaryColorHex, 0.12)})`
                                            : 'none',
                                        fontWeight: 600,
                                    }}
                                >
                                    {col.displayName}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data.rows.map((r, idx) => {
                            const total = Number(r.rowTotal ?? 0);
                            const barColor = getBarColor(total);
                            const widthPx = maxTotal ? (total / maxTotal) * 200 : 0;
                            const evenYearRow = isEvenCalendarYear(mode, r);

                            return (
                                <TableRow
                                    key={treasuryRowKey(mode, r, idx)}
                                    sx={{ cursor: mode === 'DATES' ? 'pointer' : 'default' }}
                                    onClick={() => mode === 'DATES' && onRowClick(r)}
                                    hover
                                >
                                    <TableCell sx={(theme) => ({
                                        whiteSpace: 'nowrap',
                                        ...evenYearRowCellSx(theme, evenYearRow, null),
                                    })}
                                    >
                                        {mode === 'DATES' ? formatDate(r.keyDate) : tr("{0} (avg)", [r.keyYear])}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={(theme) => ({
                                            fontWeight: 700,
                                            color: readableTextColor(barColor, theme.palette.mode === 'dark' ? '#393939' : '#eeeeee'),
                                            ...evenYearRowCellSx(theme, evenYearRow, null),
                                        })}
                                    >
                                        €{total.toLocaleString(intlLocale(), { maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell sx={(theme) => evenYearRowCellSx(theme, evenYearRow, null)}>
                                        <Box
                                            sx={{
                                                height: 18,
                                                width: 200,
                                                borderRadius: 0.75,
                                                bgcolor: (t) =>
                                                    evenYearRow
                                                        ? t.palette.mode === 'dark'
                                                            ? 'rgba(255,255,255,0.08)'
                                                            : t.palette.grey[200]
                                                        : 'action.hover',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    height: '100%',
                                                    width: `${Math.max(0, Math.min(200, widthPx))}px`,
                                                    bgcolor: barColor,
                                                }}
                                            />
                                        </Box>
                                    </TableCell>
                                    {data.columns.map((col) => {
                                        const v = Number(r.valuesByAccount?.[col.accountId] ?? 0);
                                        const ownerTint = lightenHex(col.ownerPrimaryColorHex, 0.07);
                                        return (
                                            <TableCell
                                                key={col.accountId}
                                                align="right"
                                                sx={(theme) => evenYearRowCellSx(theme, evenYearRow, ownerTint)}
                                            >
                                                {v ? `€${v.toLocaleString(intlLocale(), { maximumFractionDigits: 2 })}` : '—'}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </>
    );
}
