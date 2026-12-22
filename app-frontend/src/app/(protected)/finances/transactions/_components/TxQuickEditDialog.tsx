'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import DateTimeField from '@/components/DateTimeField';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { translate as tr } from '@/i18n/translate';
import { updateTransaction } from '../../_api/transactions-api';
import ColorDot from '../../_components/ColorDot';
import useFinancesUi from '../../_hooks/useFinancesUi';
import { invalidateTransactionCache } from '../_helpers/invalidateTransactionCache';
import { useTxPaths } from '../_hooks/useTxPaths';
import { toTxDateInput } from '../_utils/txDateRange';
import type { TxListKind, TxRow } from './types';

export type TxQuickEditField = 'category' | 'amount' | 'date' | 'details';

export default function TxQuickEditDialog({
    field, title, kind, row, onClose,
}: {
    field: TxQuickEditField;
    title: string;
    kind: TxListKind;
    row: TxRow;
    onClose: () => void;
}) {
    const { activeTeamId } = useMeContext();
    const queryClient = useQueryClient();
    const titleId = useId();
    const [amount, setAmount] = useState(String(row.amount));
    const originalDate = toTxDateInput(row.transactionDate);
    const [date, setDate] = useState(originalDate);
    const [note, setNote] = useState(row.note ?? '');
    const [entryId, setEntryId] = useState('');
    const savingRef = useRef(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const numericAmount = Number(amount.replace(',', '.'));
    const validAmount = Number.isFinite(numericAmount) && numericAmount > 0;
    const change = {
        category: entryId && entryId !== row.budgetEntryId ? { prototypeBudgetEntryId: entryId } : null,
        amount: validAmount && numericAmount !== row.amount ? { amount: numericAmount } : null,
        date: date && date !== originalDate ? { transactionDate: date } : null,
        details: note.trim() !== (row.note ?? '').trim() ? { note: note.trim() } : null,
    }[field];

    const close = () => {
        if (!savingRef.current) onClose();
    };

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!activeTeamId || savingRef.current) return;
        if (!change) {
            if (field === 'date' && date) onClose();
            return;
        }
        savingRef.current = true;
        setSaving(true);
        setError(null);
        try {
            await updateTransaction(kind, row.id, change);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : tr("Failed to update transaction"));
            savingRef.current = false;
            setSaving(false);
            return;
        }

        onClose();
        toast.success(tr("Transaction updated"));
        void invalidateTransactionCache(queryClient, activeTeamId);
    }

    return (
        <Dialog open onClose={close} onClick={(event) => event.stopPropagation()} fullWidth maxWidth="xs" aria-labelledby={titleId}>
            <Box component="form" onSubmit={save}>
                <DialogTitle id={titleId}>{title}</DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2} sx={{ pt: 0.5 }}>
                        {error && <Alert severity="error">{error}</Alert>}
                        {field === 'category' && (
                            <CategoryFields kind={kind} row={row} disabled={saving} onEntryChange={setEntryId} />
                        )}
                        {field === 'amount' && (
                            <TextField
                                label={tr("Amount")}
                                value={amount}
                                onChange={(event) => setAmount(event.target.value)}
                                slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                                required
                                autoFocus
                                disabled={saving}
                            />
                        )}
                        {field === 'date' && (
                            <DateTimeField
                                label={tr("Date")}
                                type="date"
                                value={date}
                                onValueChange={setDate}
                                required
                                autoFocus
                                disabled={saving}
                            />
                        )}
                        {field === 'details' && (
                            <TextField
                                label={tr("Note")}
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                                multiline
                                minRows={3}
                                maxRows={10}
                                autoFocus
                                disabled={saving}
                            />
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={close} disabled={saving}>{tr("Cancel")}</Button>
                    <Button type="submit" variant="contained" loading={saving} disabled={!activeTeamId || (field !== 'date' && !change)}>
                        {tr("Save")}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

function CategoryFields({
    kind, row, disabled, onEntryChange,
}: {
    kind: TxListKind;
    row: TxRow;
    disabled: boolean;
    onEntryChange: (id: string) => void;
}) {
    const { activeTeamId } = useMeContext();
    const { entryById, labelForEntry, colorForCategory, colorForSubcategory, colorForEntryId } = useFinancesUi();
    const { data, isLoading, error } = useTxPaths(activeTeamId, kind);
    const [path, setPath] = useState({
        category: row.categoryId ?? '',
        subcategory: row.subcategoryId ?? '',
        entry: row.budgetEntryId ?? '',
    });

    if (isLoading) return <LoadingSpinner centered />;
    if (error) return <Alert severity="error">{error.message}</Alert>;
    if (!data?.categories.length) return <Alert severity="info">{tr("No categories available.")}</Alert>;

    const category = data.categories.find(({ id }) => id === path.category)?.id ?? '';
    const subcategories = data.subcategoriesByCategory[category] ?? [];
    const subcategory = subcategories.find(({ id }) => id === path.subcategory)?.id ?? '';
    const entries = data.entriesBySubcategory[subcategory] ?? [];
    const entry = entries.find(({ id }) => id === path.entry)?.id ?? '';

    const chooseSubcategory = (categoryId: string, subcategoryId: string) => {
        const options = data.entriesBySubcategory[subcategoryId] ?? [];
        const entryId = options.length === 1 ? options[0].id : '';
        setPath({ category: categoryId, subcategory: subcategoryId, entry: entryId });
        onEntryChange(entryId);
    };

    return (
        <>
            <TextField
                select
                label={tr("Category")}
                value={category}
                disabled={disabled}
                autoFocus
                onChange={(event) => {
                    const categoryId = event.target.value;
                    const options = data.subcategoriesByCategory[categoryId] ?? [];
                    chooseSubcategory(categoryId, options.length === 1 ? options[0].id : '');
                }}
            >
                {data.categories.map(({ id, displayName }) => (
                    <MenuItem key={id} value={id}>
                        <ColoredOptionLabel color={colorForCategory(id)} label={displayName} />
                    </MenuItem>
                ))}
            </TextField>
            {category && subcategories.length > 0 && (
                <TextField
                    select
                    label={tr("Subcategory")}
                    value={subcategory}
                    disabled={disabled}
                    onChange={(event) => chooseSubcategory(category, event.target.value)}
                >
                    {subcategories.map(({ id, displayName }) => (
                        <MenuItem key={id} value={id}>
                            <ColoredOptionLabel color={colorForSubcategory(id)} label={displayName} />
                        </MenuItem>
                    ))}
                </TextField>
            )}
            {subcategory && entries.length > 0 && (
                <TextField
                    select
                    label={tr("Budget entry")}
                    value={entry}
                    disabled={disabled}
                    onChange={(event) => {
                        const entryId = event.target.value;
                        setPath({ ...path, entry: entryId });
                        onEntryChange(entryId);
                    }}
                >
                    {entries.map(({ id, username }) => (
                        <MenuItem key={id} value={id}>
                            <ColoredOptionLabel
                                color={colorForEntryId(id)}
                                label={labelForEntry(entryById[id] ? { entryId: id } : { username })}
                            />
                        </MenuItem>
                    ))}
                </TextField>
            )}
            {(category && !subcategories.length || subcategory && !entries.length) && (
                <Alert severity="info">{tr("No budget entries yet.")}</Alert>
            )}
        </>
    );
}

function ColoredOptionLabel({ color, label }: { color: string; label: string }) {
    return (
        <Stack component="span" direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
            <ColorDot color={color} />
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</Box>
        </Stack>
    );
}
