'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import type { Ref } from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import type { YearlyBudgetAddRow } from '../_types/yearly-budget-year-types';

type Props = {
    open: boolean;
    busy: boolean;
    error: string | null;
    year: number;
    search: string;
    onSearchChange: (value: string) => void;
    rows: YearlyBudgetAddRow[];
    formatMoney: (n: number) => string;
    searchInputRef: Ref<HTMLInputElement>;
    searchPlaceholder: string;
    onClose: () => void;
    onAdd: (entryId: string, defaultAmount: number) => void;
};

export default function YearlyBudgetAddEntryDialog({
    open,
    busy,
    error,
    year,
    search,
    onSearchChange,
    rows,
    formatMoney,
    searchInputRef,
    searchPlaceholder,
    onClose,
    onAdd,
}: Props) {
    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
            <DialogTitle>{tr("Select an entry to add")}</DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {error ? <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert> : null}

                <SearchField
                    fullWidth
                    size="small"
                    placeholder={searchPlaceholder}
                    value={search}
                    onValueChange={onSearchChange}
                    sx={{ mb: 1.5 }}
                    inputRef={searchInputRef}
                />

                {rows.length === 0 ? (
                    <Typography variant="body2" sx={{ opacity: 0.75 }}>

                        {tr("Nothing to add — all entries are already in this")} {year}  {tr("budget.")}
                    </Typography>
                ) : (
                    <Box
                        component="div"
                        sx={{
                            maxHeight: 380,
                            overflowY: 'auto',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                        }}
                    >
                        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #eee' }}>{tr("Category")}</th>
                                    <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #eee' }}>{tr("Subcategory")}</th>
                                    <th style={{ textAlign: 'right', padding: '8px', borderBottom: '1px solid #eee', width: 160 }}>{tr("Default amount")}</th>
                                    <th style={{ width: 56, borderBottom: '1px solid #eee' }} />
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => (
                                    <tr key={row.entryId}>
                                        <td style={{ padding: '8px', borderBottom: '1px dashed #eee' }}>
                                            <Typography variant="body2">{row.categoryName}</Typography>
                                        </td>
                                        <td style={{ padding: '8px', borderBottom: '1px dashed #eee' }}>
                                            <Typography variant="body2">{row.subcategoryName}</Typography>
                                        </td>
                                        <td style={{ padding: '8px', borderBottom: '1px dashed #eee', textAlign: 'right' }}>
                                            <Typography variant="body2">{formatMoney(row.defaultAmount || 0)}</Typography>
                                        </td>
                                        <td style={{ padding: '4px 6px', borderBottom: '1px dashed #eee', textAlign: 'right' }}>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                onClick={() => onAdd(row.entryId, row.defaultAmount)}
                                                disabled={busy}
                                            >

                                                {tr("Add")}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Box>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={busy} color="inherit">{tr("Close")}</Button>
            </DialogActions>
        </Dialog>
    );
}
