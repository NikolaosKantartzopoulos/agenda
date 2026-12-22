'use client';

import { useRef } from 'react';
import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

type Props = {
    open: boolean;
    busy: boolean;
    error: string | null;
    entryName: string | undefined;
    amount: string;
    onAmountChange: (value: string) => void;
    onClose: () => void;
    onSave: () => void;
    isValidAmount: boolean;
    inputMode?: 'decimal' | 'text';
};

export default function BudgetAmountEditDialog({
    open,
    busy,
    error,
    entryName,
    amount,
    onAmountChange,
    onClose,
    onSave,
    isValidAmount,
    inputMode = 'decimal',
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const editedDuringOpening = useRef(false);

    return (
        <Dialog
            open={open}
            onClose={busy ? undefined : onClose}
            fullWidth
            maxWidth="xs"
            aria-labelledby="edit-amount-title"
            slotProps={{
                transition: {
                    onEnter: () => {
                        editedDuringOpening.current = false;
                    },
                    onEntered: () => {
                        if (editedDuringOpening.current) return;
                        inputRef.current?.focus();
                        inputRef.current?.select();
                    },
                },
            }}
        >
            <DialogTitle id="edit-amount-title">{tr('Edit amount')}</DialogTitle>
            <Box
                component="form"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!busy && isValidAmount) onSave();
                }}
            >
                <DialogContent sx={{ pt: 1 }}>
                    {error ? (
                        <Alert severity="error" sx={{ mb: 1 }}>
                            {error}
                        </Alert>
                    ) : null}
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        {tr('Change amount for')} <b>{entryName ?? '—'}</b>
                    </Typography>
                    <TextField
                        autoFocus
                        inputRef={inputRef}
                        onFocus={(event) => event.target.select()}
                        fullWidth
                        size="small"
                        type="text"
                        value={amount}
                        onChange={(e) => {
                            editedDuringOpening.current = true;
                            onAmountChange(e.target.value.replace(',', '.'));
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape' && !busy) {
                                e.preventDefault();
                                onClose();
                            }
                        }}
                        placeholder="0.00"
                        slotProps={{
                            htmlInput: {
                                inputMode,
                                enterKeyHint: 'done',
                                spellCheck: false,
                                readOnly: busy,
                                'aria-label': tr('Amount'),
                            },
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button type="button" onClick={onClose} disabled={busy} color="inherit">
                        {tr('Back')}
                    </Button>
                    <Tooltip title={tr('Save (Enter)')}>
                        <span>
                            <Button
                                type="submit"
                                disabled={busy || !isValidAmount}
                                variant="contained"
                                startIcon={<SaveIcon />}
                            >
                                {busy ? tr('Saving…') : tr('Save')}
                            </Button>
                        </span>
                    </Tooltip>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
