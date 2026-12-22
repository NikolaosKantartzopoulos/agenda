'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box, Divider, Stack, Typography,
    Table, TableHead, TableRow, TableCell, TableBody, Chip, List, ListItem, ListItemText
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import TxNoteMarkdown from './TxNoteMarkdown';

type Row = {
    id: string;
    amount: number;
    categoryId?: string | null;
    transactionDate: string;
    note?: string | null;
};

export default function TxSummary({
                                      rows,
                                      getCategoryName,
                                      colorForCategory,
                                      moneyFmt,
                                      fmtDate,
                                      onRowClick,
                                      onCategoryClick,
                                  }: {
    rows: Row[];
    getCategoryName: (categoryId: string | null | undefined) => string;
    colorForCategory: (categoryId: string | null | undefined) => string;
    moneyFmt: (num: number) => string;
    fmtDate: (iso: string) => string;
    onRowClick?: (row: Row) => void;
    onCategoryClick?: (categoryId: string | null | undefined) => void;
}) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const { grandTotal, catTotals, top10 } = React.useMemo(() => {
        const grand = rows.reduce((s, r) => s + (r.amount ?? 0), 0);

        const byCat = new Map<string, number>();
        for (const row2 of rows) {
            const key2 = row2.categoryId ?? '—';
            byCat.set(key2, (byCat.get(key2) ?? 0) + (row2.amount ?? 0));
        }
        const catTotals = Array.from(byCat.entries())
            .map(([categoryId, sum]) => {
                const key = categoryId === '—' ? null : categoryId;
                return {
                    categoryId: key,
                    label: getCategoryName(key),
                    color: colorForCategory(key),
                    sum,
                };
            })
            .sort((a, b) => b.sum - a.sum);

        const top10 = [...rows].sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0)).slice(0, 10);

        return { grandTotal: grand, catTotals, top10 };
    }, [rows, getCategoryName, colorForCategory]);

    // Shared table styles (desktop only)
    const tableSx = {
        width: '100%',
        tableLayout: 'fixed' as const,
        borderCollapse: 'collapse' as const,
        '& th, & td': {
            py: 1,
            px: 1.25,
            borderBottom: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            verticalAlign: 'middle',
            fontSize: 14,
        },
        '& th': {
            fontSize: 13,
            textTransform: 'uppercase',
            letterSpacing: 0.3,
            color: 'text.secondary',
        },
    };
    const headRowSx = { height: 44 };

    return (
        isMobile ? (
            /* Mobile Layout */
            (<Stack spacing={2}>
                {/* Total */}
                <Typography variant="subtitle2" sx={{
                    fontWeight: 700
                }}>

                    {tr("Total:")} {moneyFmt(grandTotal)}
                </Typography>
                {/* Totals by category (list) */}
                <Box>
                    <Typography variant="overline" sx={{ opacity: 0.8 }}>

                        {tr("Totals by category")}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    {catTotals.length === 0 ? (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>

                            {tr("No categories in current results.")}
                        </Typography>
                    ) : (
                        <List disablePadding>
                            {catTotals.map((c) => (
                                <ListItem
                                    key={c.categoryId ?? 'none'}
                                    disableGutters
                                    sx={{ py: 0.75, px: 0 }}
                                    onClick={() => onCategoryClick?.(c.categoryId)}
                                    secondaryAction={
                                        <Typography variant="body2" sx={{
                                            fontWeight: 700
                                        }}>
                                            {moneyFmt(c.sum)}
                                        </Typography>
                                    }
                                >
                                    <ListItemText
                                        primary={
                                            <Stack direction="row" spacing={1} sx={{
                                                alignItems: "center"
                                            }}>
                                                <Box
                                                    sx={{
                                                        width: 12,
                                                        height: 12,
                                                        borderRadius: '3px',
                                                        border: '1px solid',
                                                        borderColor: 'divider',
                                                        bgcolor: c.color,
                                                        flexShrink: 0,
                                                    }}
                                                />
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                    title={c.label}
                                                    sx={{ maxWidth: '75vw' }}
                                                >
                                                    {c.label}
                                                </Typography>
                                            </Stack>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Box>
                {/* Top 10 transactions (list) */}
                <Box>
                    <Typography variant="overline" sx={{ opacity: 0.8 }}>

                        {tr("Top 10 by amount")}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    {top10.length === 0 ? (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>

                            {tr("No transactions.")}
                        </Typography>
                    ) : (
                        <Stack spacing={1}>
                            {top10.map((r) => {
                                const catName = getCategoryName(r.categoryId);
                                const catColor = colorForCategory(r.categoryId);
                                return (
                                    <Box
                                        key={r.id}
                                        onClick={() => onRowClick?.(r)}
                                        sx={{
                                            p: 1,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderRadius: 1.25,
                                            cursor: onRowClick ? 'pointer' : 'default',
                                            '&:active': { opacity: 0.9 },
                                        }}
                                    >
                                        {/* Row 1: amount (right) + date */}
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: "center",
                                                justifyContent: "space-between"
                                            }}>
                                            <Typography variant="body2" sx={{ opacity: 0.85 }}>
                                                {fmtDate(r.transactionDate)}
                                            </Typography>
                                            <Typography variant="body2" sx={{
                                                fontWeight: 700
                                            }}>
                                                {moneyFmt(r.amount ?? 0)}
                                            </Typography>
                                        </Stack>
                                        {/* Row 2: category chip */}
                                        <Stack
                                            direction="row"
                                            spacing={0.75}
                                            sx={{
                                                alignItems: "center",
                                                mt: 0.5
                                            }}>
                                            <Box
                                                sx={{
                                                    width: 10,
                                                    height: 10,
                                                    borderRadius: '2px',
                                                    border: '1px solid',
                                                    borderColor: 'divider',
                                                    bgcolor: catColor,
                                                    flexShrink: 0,
                                                }}
                                            />
                                            <Chip
                                                size="small"
                                                label={catName || '—'}
                                                sx={{
                                                    px: 0.5,
                                                    bgcolor: `${catColor}22`,
                                                    maxWidth: '75vw',
                                                    '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                                                }}
                                            />
                                        </Stack>
                                        {/* Row 3: note */}
                                        <Box sx={{ mt: 0.5, opacity: 0.9 }}>
                                            <TxNoteMarkdown note={r.note} lineClamp={2} color="text.primary" />
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Stack>
                    )}
                </Box>
            </Stack>)
        ) : (
            /* Desktop Layout */
            (<Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
                    gap: 1,
                    alignItems: 'stretch',
                }}
            >
                {/* Totals by category (table) */}
                <Box sx={{ minWidth: 320, display: 'flex', flexDirection: 'column' }}>
                    <Typography
                        variant="subtitle2"
                        sx={{
                            fontWeight: 700,
                            mb: 1
                        }}>

                        {tr("Total:")} {moneyFmt(grandTotal)}
                    </Typography>
                    <Divider />
                    <Box component="div" data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table size="small" sx={tableSx} aria-label={tr("Totals by category")}>
                            <colgroup>
                                <col style={{ width: '8%' }} />
                                <col style={{ width: '62%' }} />
                                <col style={{ width: '30%' }} />
                            </colgroup>
                            <TableHead>
                                <TableRow sx={headRowSx}>
                                    <TableCell>&nbsp;</TableCell>
                                    <TableCell>{tr("Category")}</TableCell>
                                    <TableCell align="right">€</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {catTotals.map((c) => (
                                    <TableRow key={c.categoryId ?? 'none'}
                                              onClick={() => onCategoryClick?.(c.categoryId)}
                                              hover
                                              sx={{ cursor: onCategoryClick ? 'pointer' : 'default' }}
                                        >
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    width: 12, height: 12, borderRadius: '3px',
                                                    border: '1px solid', borderColor: 'divider', bgcolor: c.color,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell title={c.label}>{c.label}</TableCell>
                                        <TableCell align="right" title={moneyFmt(c.sum)}>
                                            <Typography variant="body2" sx={{
                                                fontWeight: 600
                                            }}>{moneyFmt(c.sum)}</Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {catTotals.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3}>
                                            <Typography variant="body2" sx={{ opacity: 0.7 }}>{tr("No categories in current results.")}</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                </Box>
                {/* Top 10 transactions (table, clickable rows) */}
                <Box sx={{ minWidth: 360, display: 'flex', flexDirection: 'column' }}>
                    <Typography
                        variant="subtitle2"
                        sx={{
                            fontWeight: 700,
                            mb: 1
                        }}>

                        {tr("Top 10 by amount")}
                    </Typography>
                    <Divider />
                    <Box component="div" data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table size="small" sx={tableSx} aria-label={tr("Top 10 transactions by amount")}>
                            <colgroup>
                                <col style={{ width: '18%' }} />
                                <col style={{ width: '32%' }} />
                                <col style={{ width: '32%' }} />
                                <col style={{ width: '18%' }} />
                            </colgroup>
                            <TableHead>
                                <TableRow sx={headRowSx}>
                                    <TableCell>{tr("Date")}</TableCell>
                                    <TableCell>{tr("Category")}</TableCell>
                                    <TableCell>{tr("Note")}</TableCell>
                                    <TableCell align="right">€</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {top10.map((r) => (
                                    <TableRow
                                        key={r.id}
                                        hover
                                        sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                                        onClick={() => onRowClick?.(r)}
                                    >
                                        <TableCell>{fmtDate(r.transactionDate)}</TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1} sx={{
                                                alignItems: "center"
                                            }}>
                                                <Box
                                                    sx={{
                                                        width: 10, height: 10, borderRadius: '2px',
                                                        border: '1px solid', borderColor: 'divider',
                                                        bgcolor: colorForCategory(r.categoryId),
                                                    }}
                                                />
                                                <Typography variant="body2" noWrap title={getCategoryName(r.categoryId)}>
                                                    {getCategoryName(r.categoryId)}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <TxNoteMarkdown note={r.note} lineClamp={1} color="text.primary" />
                                        </TableCell>
                                        <TableCell align="right" style={{ whiteSpace: 'nowrap' }}>
                                            <Typography variant="body2" sx={{
                                                fontWeight: 600
                                            }}>{moneyFmt(r.amount ?? 0)}</Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {top10.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" sx={{ opacity: 0.7 }}>{tr("No transactions.")}</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                </Box>
            </Box>)
        )
    );
}
