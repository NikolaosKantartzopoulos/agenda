'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Card,
    CardHeader,
    CardContent,
    Chip,
    IconButton,
    Stack,
    Typography,
    Tooltip,
    Checkbox,
    FormControlLabel,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

type Freq = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null | undefined;

export function CategoryBlockDesktop({
                                         category,
                                         rows,
                                         catTotalLabel,
                                         money,
                                         selected,
                                         onToggle,
                                         onOpenCategory,
                                         displayNameByUsername,
                                     }: {
    category: {
        categoryId: string;
        categoryDisplayName: string;
        categoryTransactionType: 'INCOME' | 'EXPENSE' | null;
        effectiveHexColor: string | null;
    };
    rows: Array<{ entry: any; sub?: any }>;
    catTotalLabel: string;
    money: { format: (n: number, currency?: string) => string };
    selected: Record<string, boolean>;
    onToggle: (entryId: string) => void;
    onOpenCategory: (categoryId: string) => void;
    displayNameByUsername: Record<string, string>;
}) {
    const catId = category.categoryId;

    return (
        <Card variant="outlined" sx={{ scrollMarginTop: '80px' }}>
            <CardHeader
                title={
                    <Stack direction="row" spacing={1} sx={{
                        alignItems: "center"
                    }}>
                        <Typography variant="body1" sx={{ mr: 1 }}>
                            {category.categoryDisplayName}
                        </Typography>
                        <Chip
                            size="small"
                            label={category.categoryTransactionType ?? '—'}
                            color={category.categoryTransactionType === 'INCOME' ? 'success' : 'default'}
                            variant="filled"
                        />
                        <Box sx={{ flex: 1 }} />
                        <Stack direction="row" spacing={1} sx={{
                            alignItems: "center"
                        }}>
                            <Typography variant="body2" sx={{ opacity: 0.75 }}>

                                {tr("Category total:")}
                            </Typography>
                            <Chip size="small" color="primary" variant="outlined" label={catTotalLabel} />
                        </Stack>
                    </Stack>
                }
                action={
                    <Tooltip title={tr("Open category")}>
                        <IconButton color="inherit" onClick={() => onOpenCategory(catId)}>
                            <FolderOpenIcon />
                        </IconButton>
                    </Tooltip>
                }
            />
            <CardContent sx={{ pt: 0.5 }}>
                {rows.length === 0 ? (
                    <Typography variant="body2" sx={{ opacity: 0.8 }}>

                        {tr("No entries in this category.")}
                    </Typography>
                ) : (
                    <Box component="div" data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                        <Box
                            component="table"
                            sx={{
                                width: '100%',
                                tableLayout: 'fixed',
                                borderCollapse: 'collapse',
                                '& th, & td': {
                                    py: 0.75,
                                    px: 1,
                                    borderBottom: '1px dashed',
                                    borderColor: 'divider',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    verticalAlign: 'middle',
                                },
                                '& th': {
                                    fontSize: 12,
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.3,
                                    color: 'text.secondary',
                                },
                                '& tr:last-child td': { borderBottom: 'none' },
                            }}
                        >
                            <colgroup>
                                <col style={{ width: 56 }} />
                                <col style={{ width: '28%' }} />
                                <col />
                                <col style={{ width: 140 }} />
                                <col style={{ width: 160 }} />
                            </colgroup>

                            <thead>
                            <tr>
                                <th align="left">{tr("Use")}</th>
                                <th align="left">{tr("Subcategory")}</th>
                                <th align="left">{tr("Budget entry")}</th>
                                <th align="left">{tr("Frequency")}</th>
                                <th align="right">{tr("Annual (signed)")}</th>
                            </tr>
                            </thead>

                            <tbody>
                            {rows
                                .slice()
                                .sort((a, b) => {
                                    const sa = selected[a.entry.entryId] ? 0 : 1;
                                    const sb = selected[b.entry.entryId] ? 0 : 1;
                                    if (sa !== sb) return sa - sb;
                                    const sc = new Intl.Collator(undefined).compare(
                                        a.sub?.subcategoryDisplayName ?? '',
                                        b.sub?.subcategoryDisplayName ?? '',
                                    );
                                    if (sc !== 0) return sc;
                                    const da =
                                        Number(b.entry.expectedAbsoluteAnnualAmount ?? 0) -
                                        Number(a.entry.expectedAbsoluteAnnualAmount ?? 0);
                                    if (da !== 0) return da;
                                    return a.entry.entryId.localeCompare(b.entry.entryId);
                                })
                                .map(({ entry, sub }) => {
                                    const checked = !!selected[entry.entryId];
                                    const who = entry.entryDisplayName ?? tr("Common");
                                    const uname = entry.budgetEntryTiedUserUsername ?? null;

                                    return (
                                        <tr key={entry.entryId}>
                                            <td>
                                                <FormControlLabel
                                                    sx={{ m: 0 }}
                                                    control={
                                                        <Checkbox
                                                            size="small"
                                                            checked={checked}
                                                            onChange={() => onToggle(entry.entryId)}
                                                        />
                                                    }
                                                    label=""
                                                />
                                            </td>
                                            <td>
                                                <Stack direction="row" spacing={1} sx={{
                                                    alignItems: "center"
                                                }}>
                                                    <Box
                                                        sx={{
                                                            width: 10,
                                                            height: 10,
                                                            borderRadius: '2px',
                                                            border: '1px solid',
                                                            borderColor: 'divider',
                                                            bgcolor: sub?.subcategoryEffectiveHexColor ?? category.effectiveHexColor ?? '#999',
                                                        }}
                                                    />
                                                    <Typography variant="body2" noWrap title={sub?.subcategoryDisplayName ?? '—'}>
                                                        {sub?.subcategoryDisplayName ?? '—'}
                                                    </Typography>
                                                </Stack>
                                            </td>
                                            <td>
                                                <Typography variant="body2" sx={{
                                                    fontWeight: checked ? 600 : 400
                                                }}>
                                                    {uname ? displayNameByUsername[uname] ?? uname : who}
                                                </Typography>
                                                {uname && displayNameByUsername[uname] && displayNameByUsername[uname] !== uname && (
                                                    <Typography variant="caption" sx={{ opacity: 0.65 }}>
                                                        @{uname}
                                                    </Typography>
                                                )}
                                                {entry.notes ? (
                                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                                        {entry.notes}
                                                    </Typography>
                                                ) : null}
                                            </td>
                                            <td>
                                                <Chip
                                                    size="small"
                                                    label={labelFrequency(entry.frequency)}
                                                    variant={checked ? 'filled' : 'outlined'}
                                                    color={
                                                        entry.frequency === 'ONGOING'
                                                            ? 'info'
                                                            : entry.frequency === 'PER_YEAR'
                                                                ? 'success'
                                                                : 'warning'
                                                    }
                                                />
                                            </td>
                                            <td align="right">
                                                <Typography variant="body2" sx={{
                                                    fontWeight: checked ? 700 : 400
                                                }}>
                                                    {money.format(Number(entry.expectedSignedAnnualAmount ?? 0), entry.currencyCode)}
                                                </Typography>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Box>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
}

function labelFrequency(f: Freq) {
    switch (f) {
        case 'PER_YEAR':
            return tr("Per year");
        case 'ONGOING':
            return tr("Ongoing");
        case 'ONE_OFF':
            return tr("One-off");
        default:
            return '—';
    }
}
