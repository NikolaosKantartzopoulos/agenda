'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';

export type ConfirmDialogProps = {
    open: boolean;
    title: string;
    body?: React.ReactNode;
    error?: string | null;
    loading?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
    confirmLabel?: string;
    confirmColor?: 'error' | 'primary' | 'warning' | 'success' | 'inherit' | 'secondary' | 'info';
    confirmIcon?: React.ReactNode;
};

export default function ConfirmDialog({
    open,
    title,
    body,
    error,
    loading = false,
    onCancel,
    onConfirm,
    confirmLabel = tr("Confirm"),
    confirmColor = 'error',
    confirmIcon,
}: ConfirmDialogProps) {
    return (
        <Dialog open={open} onClose={loading ? undefined : onCancel} maxWidth="xs" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                {body ? (
                    typeof body === 'string' ? (
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            {body}
                        </Typography>
                    ) : (
                        body
                    )
                ) : null}
                {error ? <Alert severity="error">{error}</Alert> : null}
            </DialogContent>
            <DialogActions>
                <Button onClick={onCancel} disabled={loading} color="inherit" variant="text">

                    {tr("Cancel")}
                </Button>
                <Button
                    color={confirmColor}
                    variant="contained"
                    onClick={onConfirm}
                    disabled={loading}
                    startIcon={confirmIcon}
                >
                    {loading ? tr("Working…") : confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
