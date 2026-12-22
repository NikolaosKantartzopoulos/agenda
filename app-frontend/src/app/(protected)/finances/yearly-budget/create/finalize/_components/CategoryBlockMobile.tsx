'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Card,
    CardContent,
    Stack,
    Typography,
    Chip,
    IconButton,
    Tooltip,
    Checkbox,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

type Freq = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null | undefined;

export function CategoryBlockMobile({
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
    const accent = category.effectiveHexColor;

    return (
        <Card
            variant="outlined"
            sx={{
                scrollMarginTop: '72px',
                width: '100%',
                borderLeft: accent ? `3px solid ${accent}` : undefined,
            }}
        >
            <Stack
                direction="row"
                sx={{
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.25,
                    pt: 1,
                    pb: 0.75,
                    width: '100%',
                }}
            >
                <Typography
                    variant="subtitle2"
                    noWrap
                    title={category.categoryDisplayName}
                    sx={{ fontWeight: 700, fontSize: '0.8125rem', minWidth: 0, flex: '1 1 auto' }}
                >
                    {category.categoryDisplayName}
                </Typography>
                <Chip
                    size="small"
                    label={category.categoryTransactionType ?? '—'}
                    color={category.categoryTransactionType === 'INCOME' ? 'success' : 'default'}
                    variant="filled"
                    sx={{ height: 20, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 } }}
                />
                <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={catTotalLabel}
                    sx={{ height: 20, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 }, flexShrink: 0 }}
                />
                <Tooltip title={tr("Open category")}>
                    <IconButton
                        size="small"
                        color="inherit"
                        onClick={() => onOpenCategory(catId)}
                        sx={{ p: 0.5, ml: -0.25 }}
                    >
                        <FolderOpenIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                </Tooltip>
            </Stack>

            <CardContent sx={{ pt: 0, px: 1, pb: 1, '&:last-child': { pb: 1 } }}>
                {rows.length === 0 ? (
                    <Typography variant="caption" sx={{ opacity: 0.8, px: 0.5 }}>

                        {tr("No entries in this category.")}
                    </Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {rows.map((r) => (
                            <MobileEntryCard
                                key={r.entry.entryId}
                                row={r}
                                category={category}
                                selected={selected}
                                onToggle={onToggle}
                                money={money}
                                displayNameByUsername={displayNameByUsername}
                            />
                        ))}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}

function MobileEntryCard({
                             row,
                             category,
                             selected,
                             onToggle,
                             money,
                             displayNameByUsername,
                         }: {
    row: { entry: any; sub?: any };
    category: any;
    selected: Record<string, boolean>;
    onToggle: (entryId: string) => void;
    money: { format: (n: number, currency?: string) => string };
    displayNameByUsername: Record<string, string>;
}) {
    const e = row.entry;
    const checked = !!selected[e.entryId];
    const who = e.entryDisplayName ?? tr("Common");
    const uname = e.budgetEntryTiedUserUsername ?? null;
    const display = uname ? displayNameByUsername[uname] ?? uname : who;
    const subColor = row.sub?.subcategoryEffectiveHexColor ?? category.effectiveHexColor;

    return (
        <Box
            onClick={() => onToggle(e.entryId)}
            sx={(t) => ({
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto',
                gridTemplateRows: 'auto auto',
                columnGap: 0.75,
                rowGap: 0.25,
                alignItems: 'center',
                width: '100%',
                px: 0.75,
                py: 0.75,
                borderRadius: 1,
                bgcolor: checked ? alpha(t.palette.primary.main, 0.06) : alpha(t.palette.action.hover, 0.04),
                border: '1px solid',
                borderColor: checked ? alpha(t.palette.primary.main, 0.35) : 'divider',
                cursor: 'pointer',
            })}
        >
            <Checkbox
                size="small"
                checked={checked}
                onChange={() => onToggle(e.entryId)}
                onClick={(ev) => ev.stopPropagation()}
                sx={{ p: 0.25, gridRow: '1 / span 2', alignSelf: 'center' }}
            />

            <Stack spacing={0} sx={{ minWidth: 0, gridColumn: 2, gridRow: 1 }}>
                <Typography
                    variant="body2"
                    noWrap
                    title={display}
                    sx={{ fontWeight: 600, fontSize: '0.8125rem', lineHeight: 1.25 }}
                >
                    {display}
                </Typography>
                {e.notes ? (
                    <Typography variant="caption" noWrap sx={{ opacity: 0.65, fontSize: '0.65rem', lineHeight: 1.2 }}>
                        {e.notes}
                    </Typography>
                ) : null}
            </Stack>

            <Typography
                variant="body2"
                sx={{
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    whiteSpace: 'nowrap',
                    gridColumn: 3,
                    gridRow: 1,
                    justifySelf: 'end',
                    pl: 0.5,
                }}
            >
                {money.format(Number(e.expectedSignedAnnualAmount ?? 0), e.currencyCode)}
            </Typography>

            <Stack
                direction="row"
                sx={{
                    gap: 0.5,
                    alignItems: 'center',
                    minWidth: 0,
                    gridColumn: '2 / span 2',
                    gridRow: 2,
                    flexWrap: 'nowrap',
                    overflow: 'hidden',
                }}
            >
                <Chip
                    size="small"
                    label={row.sub?.subcategoryDisplayName ?? '—'}
                    sx={(t) => ({
                        height: 18,
                        fontSize: '0.625rem',
                        maxWidth: '55%',
                        '& .MuiChip-label': { px: 0.6, overflow: 'hidden', textOverflow: 'ellipsis' },
                        bgcolor: alpha(subColor ?? t.palette.grey[400], 0.15),
                        color: t.palette.text.primary,
                        border: '1px solid',
                        borderColor: alpha(subColor ?? t.palette.grey[400], 0.4),
                    })}
                />
                <Chip
                    size="small"
                    label={labelFrequency(e.frequency)}
                    sx={[
                        chipSxForFrequency(e.frequency),
                        {
                            height: 18,
                            fontSize: '0.625rem',
                            flexShrink: 0,
                            '& .MuiChip-label': { px: 0.6 },
                        },
                    ]}
                />
            </Stack>
        </Box>
    );
}

function chipSxForFrequency(f?: Freq): (theme: any) => any {
    return (theme) => {
        const make = (key: 'success' | 'info' | 'warning' | 'grey') => ({
            bgcolor: alpha(theme.palette[key].main, 0.12),
            color: theme.palette[key].dark,
            border: '1px solid',
            borderColor: alpha(theme.palette[key].main, 0.35),
        });

        switch (f) {
            case 'PER_YEAR':
                return make('success');
            case 'ONGOING':
                return make('info');
            case 'ONE_OFF':
                return make('warning');
            default:
                return make('grey');
        }
    };
}

function labelFrequency(f?: Freq) {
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
