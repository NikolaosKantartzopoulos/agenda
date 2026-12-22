'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import type useUpdateBudgetEntryPage from '../_hooks/useUpdateBudgetEntryPage';

type Vm = Pick<
    ReturnType<typeof useUpdateBudgetEntryPage>,
    'confirmOpen' | 'deleting' | 'onCloseDeleteDialog' | 'onDelete'
>;

export default function BudgetEntryDeleteDialog({
    confirmOpen,
    deleting,
    onCloseDeleteDialog,
    onDelete,
}: Vm) {
    return (
        <Dialog
            open={confirmOpen}
            onClose={onCloseDeleteDialog}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle>{tr("Delete budget entry")}</DialogTitle>
            <DialogContent>
                <Typography variant="body2" sx={{ mt: 1 }}>

                    {tr("This will permanently delete this budget entry. This cannot be undone.")}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={onCloseDeleteDialog}
                    disabled={deleting}
                    color="inherit"
                    variant="text"
                >

                    {tr("Cancel")}
                </Button>
                <Button onClick={onDelete} disabled={deleting} color="error" variant="contained">

                    {tr("Delete")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
