'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';

type Props = {
    open: boolean;
    busy: boolean;
    error: string | null;
    year: number;
    onClose: () => void;
    onConfirm: () => void;
};

export default function YearlyBudgetDeleteDialog({
    open,
    busy,
    error,
    year,
    onClose,
    onConfirm,
}: Props) {
    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle>{tr("Delete yearly budget")}</DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
                {error ? <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert> : null}
                <Typography variant="body2" sx={{ mt: 0.5 }}>

                    {tr("This will permanently delete the yearly budget for")} <b>{year}</b>{tr(". This cannot be undone.")}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} disabled={busy} color="inherit">{tr("Cancel")}</Button>
                <Button
                    onClick={onConfirm}
                    disabled={busy}
                    color="error"
                    variant="contained"
                    startIcon={<DeleteOutlinedIcon />}
                >
                    {busy ? tr("Deleting…") : tr("Delete")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
