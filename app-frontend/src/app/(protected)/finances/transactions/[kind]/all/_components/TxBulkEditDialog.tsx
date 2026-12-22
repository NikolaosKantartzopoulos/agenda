import { useRef, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { translate as tr } from '@/i18n/translate';
import { bulkEditTransactions, type TxKind } from '@/app/(protected)/finances/_api/transactions-api';
import TxForm, { type TxBulkChanges } from '../../../_components/TxForm';

export default function TxBulkEditDialog({
    ids,
    kind,
    onClose,
    onSaved,
}: {
    ids: string[];
    kind: TxKind | 'all';
    onClose: () => void;
    onSaved: () => Promise<void>;
}) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const savingRef = useRef(false);

    const close = () => {
        if (!savingRef.current) onClose();
    };

    const save = async (changes: TxBulkChanges, destinationKind?: TxKind) => {
        if (savingRef.current) return;
        savingRef.current = true;
        setSaving(true);
        setError(null);
        try {
            await bulkEditTransactions(ids, changes, destinationKind);
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : tr("Mass edit failed"));
            savingRef.current = false;
            setSaving(false);
            return;
        }

        onClose();
        toast.success(tr("Updated transactions ({0})", [ids.length]));
        await onSaved();
    };

    return (
        <Dialog open onClose={close} fullWidth maxWidth="md" aria-labelledby="mass-edit-title">
            <DialogTitle id="mass-edit-title">{tr("Mass edit")}</DialogTitle>
            <DialogContent dividers>
                <Typography variant="body2" sx={{ mb: 2 }}>
                    {tr("Apply changes to all matching transactions ({0}). Blank amount and date fields keep their current values.", [ids.length])}
                </Typography>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <TxForm
                    mode="bulk"
                    kind={kind === 'all' ? 'ongoing' : kind}
                    bulk={{ allowKindChange: kind === 'all', onSubmit: save }}
                    submitLabel={tr("Apply changes")}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={close} disabled={saving}>{tr("Cancel")}</Button>
            </DialogActions>
        </Dialog>
    );
}
