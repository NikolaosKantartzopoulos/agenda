'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

type Props = {
    open: boolean;
    bulkCount: number;
    bulkPhrase: string;
    bulkLoading: boolean;
    bulkError: string | null;
    bulkEnabled: boolean;
    onPhraseChange: (value: string) => void;
    onClose: () => void;
    onConfirm: () => void;
};

export default function TxBulkDeleteDialog({
    open,
    bulkCount,
    bulkPhrase,
    bulkLoading,
    bulkError,
    bulkEnabled,
    onPhraseChange,
    onClose,
    onConfirm,
}: Props) {
    return (
        <Dialog open={open} onClose={bulkLoading ? undefined : onClose} fullWidth maxWidth="xs">
            <DialogTitle>

                {tr("Bulk delete {0} shown transactions?", [bulkCount])}
            </DialogTitle>
            <DialogContent>
                <Stack spacing={1.5} sx={{ mt: 0.5 }}>
                    <Alert severity="warning">

                        {tr("This will permanently delete all transactions currently visible with your filters.")}
                    </Alert>
                    <Typography variant="body2">

                        {tr("Type")} <b>delete</b>  {tr("to enable the button:")}
                    </Typography>
                    <TextField
                        autoFocus
                        placeholder="delete"
                        value={bulkPhrase}
                        onChange={(e) => onPhraseChange(e.target.value)}
                        disabled={bulkLoading}
                        fullWidth
                    />
                    {bulkError && <Alert severity="error">{bulkError}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={bulkLoading}>{tr("Cancel")}</Button>
                <Button
                    onClick={onConfirm}
                    color="error"
                    variant="contained"
                    disabled={!bulkEnabled || bulkLoading}
                >
                    {bulkLoading ? tr("Deleting…") : tr("Delete {0}", [bulkCount])}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
