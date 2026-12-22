'use client';

import { useCallback, useRef } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, Stack, TextField } from '@mui/material';
import { Save, X } from 'lucide-react';
import { translate as tr } from '@/i18n/translate';
import { EmojiPicker } from './EmojiPicker';

export function ShoppingEditDialog({
    open,
    title,
    showEmoji,
    name,
    emoji,
    saving,
    fieldError,
    errorMessage,
    setName,
    setEmoji,
    onClose,
    onSave,
}: {
    open: boolean;
    title: string;
    showEmoji: boolean;
    name: string;
    emoji: string;
    saving: boolean;
    fieldError?: string;
    errorMessage?: string;
    setName: (value: string) => void;
    setEmoji: (value: string) => void;
    onClose: () => void;
    onSave: () => void;
}) {
    const emojiInputRef = useRef<HTMLInputElement>(null);
    const focusNameInput = useCallback((input: HTMLInputElement | null) => {
        if (!open || !input) return;

        input.focus();
        const end = input.value.length;
        input.setSelectionRange(end, end);
    }, [open]);

    return (
        <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle sx={{ pb: 1 }}>{title}</DialogTitle>
            <DialogContent sx={{ pt: '20px !important', overflow: 'visible' }}>
                <Stack spacing={1.25}>
                    {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
                    <TextField
                        label={tr("Name")}
                        inputRef={focusNameInput}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        size="small"
                        fullWidth
                        required
                        error={!!fieldError}
                        helperText={fieldError}
                    />
                    {showEmoji && (
                        <TextField
                            inputRef={emojiInputRef}
                            label={tr("Emoji")}
                            value={emoji}
                            onChange={(e) => setEmoji(e.target.value)}
                            size="small"
                            fullWidth
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <EmojiPicker
                                                value={emoji}
                                                onChange={(value) => {
                                                    setEmoji(value);
                                                    requestAnimationFrame(() =>
                                                        emojiInputRef.current?.focus(),
                                                    );
                                                }}
                                            />
                                        </InputAdornment>
                                    ),
                                },
                                htmlInput: { maxLength: 8 },
                            }}
                        />
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 1.5 }}>
                <Button startIcon={<X size={16} />} onClick={onClose} disabled={saving}>

                    {tr("Cancel")}
                </Button>
                <Button
                    variant="contained"
                    startIcon={<Save size={16} />}
                    onClick={onSave}
                    disabled={saving || !name.trim()}
                >
                    {saving ? tr("Saving...") : tr("Save")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
