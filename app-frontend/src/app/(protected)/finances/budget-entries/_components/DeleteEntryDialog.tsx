'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Button, Typography } from '@mui/material';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';

export default function DeleteEntryDialog({
                                              open,
                                              deleting,
                                              uiError,
                                              onClose,
                                              onConfirm,
                                          }: {
    open: boolean;
    deleting: boolean;
    uiError: { title: string; description?: string; severity: 'error' | 'warning' | 'info' | 'success' } | null;
    onClose: () => void;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onClose={() => (!deleting ? onClose() : undefined)} maxWidth="xs" fullWidth>
            <DialogTitle>{tr("Delete budget entry")}</DialogTitle>
            <DialogContent>
                {uiError && (
                    <Alert severity={uiError.severity} sx={{ mb: 1 }}>
                        <strong>{uiError.title}</strong>
                        {uiError.description ? <> — {uiError.description}</> : null}
                    </Alert>
                )}
                <Typography variant="body2" sx={{ mt: 1 }}>

                    {tr("This will permanently delete this budget entry. This cannot be undone.")}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} disabled={deleting} color="inherit" variant="text">

                    {tr("Cancel")}
                </Button>
                <Button onClick={onConfirm} disabled={deleting} color="error" variant="contained" startIcon={<DeleteOutlined />}>

                    {tr("Delete")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
