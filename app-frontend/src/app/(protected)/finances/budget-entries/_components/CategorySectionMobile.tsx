'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Card,
    CardHeader,
    CardContent,
    Stack,
    Typography,
    Chip,
    IconButton,
    Tooltip,
    Divider,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';

type Frequency = 'PER_YEAR' | 'ONGOING' | 'ONE_OFF' | null;

type Row = {
    id: string;
    who: string;
    subName: string;
    subColor: string;
    userColor: string;
    annualSigned: number;
    monthlySigned: number;
    currencyCode: string;
    frequency?: Frequency;
};

export default function MobileCategorySection({
                                                  id,
                                                  category,
                                                  signedTotal,
                                                  rows,
                                                  money,
                                                  onOpenCategory,
                                                  onEditEntry,
                                                  onAskDelete,
                                                  deletingId,
                                                  OpenCategoryIcon,
                                              }: {
    id: string;
    category: {
        categoryId: string;
        categoryDisplayName: string;
        categoryTransactionType: 'INCOME' | 'EXPENSE' | null;
        categoryTransactionTypeDisplayName: string | null;
        effectiveHexColor: string | null;
    };
    signedTotal: number;
    rows: Row[];
    money: { format: (num: number, currency?: string) => string };
    onOpenCategory: () => void;
    onEditEntry: (id: string) => void;
    onAskDelete: (id: string) => void;
    deletingId: string | null;
    OpenCategoryIcon: React.ReactNode;
}) {
    return (
        <Card variant="outlined" id={id} sx={{ scrollMarginTop: '72px' }}>
            <CardHeader
                title={
                    <Stack direction="row" spacing={1} sx={{
                        alignItems: "center"
                    }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {category.categoryDisplayName}
                        </Typography>
                        <Chip
                            size="small"
                            label={category.categoryTransactionTypeDisplayName ?? category.categoryTransactionType ?? '—'}
                            color={category.categoryTransactionType === 'INCOME' ? 'success' : 'default'}
                            variant="filled"
                        />
                        <Box sx={{ flex: 1 }} />
                        <Stack direction="row" spacing={1} sx={{
                            alignItems: "center"
                        }}>
                            <Typography variant="caption" sx={{ opacity: 0.75 }}>

                                {tr("Total")}
                            </Typography>
                            <Chip size="small" color="primary" variant="outlined" label={money.format(signedTotal)} />
                        </Stack>
                    </Stack>
                }
                action={
                    <Tooltip title={tr("Open category")}>
                        <IconButton color="inherit" onClick={onOpenCategory}>
                            {OpenCategoryIcon}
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
                    <Stack spacing={1}>
                        {rows.map((r, idx) => (
                            <React.Fragment key={r.id}>
                                {idx > 0 && <Divider sx={{ opacity: 0.5 }} />}
                                <MobileEntryCard
                                    row={r}
                                    money={money}
                                    onEdit={() => onEditEntry(r.id)}
                                    onDelete={() => onAskDelete(r.id)}
                                    deleting={deletingId === r.id}
                                />
                            </React.Fragment>
                        ))}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}

function MobileEntryCard({
                             row,
                             money,
                             onEdit,
                             onDelete,
                             deleting,
                         }: {
    row: Row;
    money: { format: (num2: number, currency?: string) => string };
    onEdit: () => void;
    onDelete: () => void;
    deleting: boolean;
}) {
    return (
        <Stack spacing={0.75}>
            {/* Top line: who (bold) + actions */}
            <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
            }}>
                {/* user color */}
                <Box
                    sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '2px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: row.userColor,
                        flex: '0 0 10px',
                    }}
                />
                <Typography
                    variant="body1"
                    noWrap
                    title={row.who}
                    sx={{
                        fontWeight: 700,
                        flex: 1
                    }}>
                    {row.who}
                </Typography>

                <RowActionsMobile deleting={deleting} onEdit={onEdit} onDelete={onDelete} />
            </Stack>
            {/* Second line: subcategory tag + frequency */}
            <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
            }}>
                <Chip
                    size="small"
                    label={row.subName || '—'}
                    sx={(t) => ({
                        bgcolor: alpha(row.subColor || t.palette.grey[400], 0.15),
                        color: t.palette.text.primary,
                        border: '1px solid',
                        borderColor: alpha(row.subColor || t.palette.grey[400], 0.4),
                    })}
                />
                <Chip size="small" label={labelFrequency(row.frequency)} sx={chipSxForFrequency(row.frequency)} />
            </Stack>
            {/* Amounts: two columns */}
            <Stack direction="row" spacing={2}>
                <Stack spacing={0}>
                    <Typography variant="caption" sx={{ opacity: 0.75 }}>

                        {tr("Annual")}
                    </Typography>
                    <Typography variant="body2">
                        <b>{money.format(row.annualSigned, row.currencyCode)}</b>
                    </Typography>
                </Stack>
                <Stack spacing={0}>
                    <Typography variant="caption" sx={{ opacity: 0.75 }}>

                        {tr("Monthly")}
                    </Typography>
                    <Typography variant="body2">{money.format(row.monthlySigned, row.currencyCode)}</Typography>
                </Stack>
            </Stack>
        </Stack>
    );
}

function RowActionsMobile({
                              deleting,
                              onEdit,
                              onDelete,
                          }: {
    deleting: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <Stack direction="row" spacing={0.25}>
            <Tooltip title={tr("Edit")}>
                <IconButton size="small" onClick={onEdit}>
                    <EditIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Tooltip title={tr("Delete")}>
                <IconButton size="small" color="error" onClick={onDelete} disabled={deleting}>
                    <DeleteOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        </Stack>
    );
}

/* local helpers */

function labelFrequency(folder?: Frequency) {
    switch (folder) {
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

function chipSxForFrequency(folder2?: Frequency): (theme: any) => any {
    return (theme) => {
        const make = (key: 'success' | 'info' | 'warning' | 'grey') => ({
            bgcolor: alpha(theme.palette[key].main, 0.12),
            color: theme.palette[key].dark,
            border: '1px solid',
            borderColor: alpha(theme.palette[key].main, 0.35),
        });

        switch (folder2) {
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
