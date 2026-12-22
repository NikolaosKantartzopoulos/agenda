'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
    TextField,
    MenuItem,
    Button,
} from '@mui/material';

type Props = {
    open: boolean;
    onClose: () => void;
    onSubmit: (payload: { displayName: string; ownerUsername?: string | null }) => Promise<void>;
    title: string;
    initial?: { displayName: string; ownerUsername?: string | null };
    teamMembers: { username: string; displayName: string | null; primaryColorHex?: string | null }[];
};

/**
 * Modal for creating or editing a Treasury Account.
 * Keyboard-friendly: Tab/Shift+Tab navigate, Enter submits, Esc cancels.
 */
export function UpsertAccountDialog({
                                        open,
                                        onClose,
                                        onSubmit,
                                        title,
                                        initial,
                                        teamMembers,
                                    }: Props) {
    const [displayName, setDisplayName] = React.useState(initial?.displayName ?? '');
    const [ownerUsername, setOwnerUsername] = React.useState<string | ''>(initial?.ownerUsername ?? '');
    const [submitting, setSubmitting] = React.useState(false);

    const displayRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (open) {
            setDisplayName(initial?.displayName ?? '');
            setOwnerUsername(initial?.ownerUsername ?? '');
            // Focus first input when opened
            setTimeout(() => displayRef.current?.focus(), 80);
        }
    }, [open, initial]);

    const canSubmit = displayName.trim().length > 0 && !submitting;

    const handleSubmit = async () => {
        if (!canSubmit) return;
        setSubmitting(true);
        try {
            await onSubmit({
                displayName: displayName.trim(),
                ownerUsername: ownerUsername || null,
            });
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && canSubmit) {
            e.preventDefault();
            void handleSubmit();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2} sx={{ mt: 0.5 }}>
                    <TextField
                        label={tr("Display name")}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        fullWidth
                        inputRef={displayRef}
                        helperText={`${displayName.length}/64`}
                        onKeyDown={handleKeyDown}
                        slotProps={{
                            htmlInput: { maxLength: 64 }
                        }}
                    />
                    <TextField
                        label={tr("Owner (optional)")}
                        select
                        fullWidth
                        value={ownerUsername}
                        onChange={(e) => setOwnerUsername(e.target.value)}
                        onKeyDown={handleKeyDown}
                    >
                        <MenuItem value="">{tr("— No owner —")}</MenuItem>
                        {teamMembers.map((m) => (
                            <MenuItem key={m.username} value={m.username}>
                                {m.displayName || m.username}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={onClose}
                    disabled={submitting}
                    color="inherit"
                    tabIndex={0}
                >

                    {tr("Cancel")}
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={!canSubmit}
                    tabIndex={0}
                >
                    {submitting ? tr("Saving…") : tr("Save")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
