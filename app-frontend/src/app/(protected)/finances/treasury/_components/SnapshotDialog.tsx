'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    InputAdornment,
    Stack,
    TextField,
    Tooltip,
    Typography,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LoadingSpinner from '@/components/LoadingSpinner';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';

import { useMeContext } from '@/contexts/me-context';
import { useTreasuryLogic, TreasuryAccountDto, UUID } from '../_hooks/useTreasuryLogic';

type Props = {
    open: boolean;
    onClose: () => void;

    /** Provide the accounts shown in the form. */
    accounts: TreasuryAccountDto[];

    /**
     * Initial values per accountId (from the row you clicked).
     * If provided we do not fetch anything; we seed from this map.
     */
    initialValues?: Record<UUID, number>;

    /** Preselect date (yyyy-mm-dd). Defaults to today. */
    initialDateISO?: string;

    /** Called after save. */
    onSubmit: (payload: { dateIso: string; entries: { accountId: UUID; amount: number }[] }) => Promise<void>;
};

export function SnapshotDialog({
                                   open,
                                   onClose,
                                   accounts,
                                   initialValues,
                                   initialDateISO,
                                   onSubmit,
                               }: Props) {
    const { activeTeamId } = useMeContext();
    useTreasuryLogic(activeTeamId);

    // state
    const [loading, setLoading] = React.useState(false);
    const [saving, setSaving] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const [dateISO, setDateISO] = React.useState<string>(() => {
        if (initialDateISO) return initialDateISO;
        const date2 = new Date();
        const mm = String(date2.getMonth() + 1).padStart(2, '0');
        const dd = String(date2.getDate()).padStart(2, '0');
        return `${date2.getFullYear()}-${mm}-${dd}`;
    });

    // amounts as strings for TextField
    const [form, setForm] = React.useState<Record<UUID, string>>({});

    // seed guard + focusing
    const seededRef = React.useRef(false);
    const firstInputRef = React.useRef<HTMLInputElement | null>(null);

    // stable key for accounts shape
    const accountsKey = React.useMemo(() => (accounts ?? []).map((a) => a.accountId).join(','), [accounts]);

    // seed form from props
    React.useEffect(() => {
        if (!open) {
            // allow re-seeding on next open
            seededRef.current = false;
            return;
        }
        if (seededRef.current) return; // already seeded for this open
        seededRef.current = true;

        setLoading(true);
        setError(null);

        // date
        if (initialDateISO) setDateISO(initialDateISO);

        // values → initialValues if provided, else zeros for each account
        const map: Record<UUID, string> = {};
        (accounts ?? []).forEach((a) => {
            const value2 = initialValues?.[a.accountId] ?? 0;
            map[a.accountId] = String(value2);
        });
        setForm(map);

        setLoading(false);
    }, [open, accountsKey, initialDateISO, initialValues]);

    // focus the first amount input on open (after we finish seeding/loading)
    React.useEffect(() => {
        if (open && !loading) {
            const text = setTimeout(() => {
                if (firstInputRef.current) {
                    firstInputRef.current.focus();
                    firstInputRef.current.select(); // ← select the whole value
                }
            }, 60);
            return () => clearTimeout(text);
        }
    }, [open, loading, accountsKey]);

    // submit on Enter anywhere in the dialog
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !saving && !loading) {
            e.preventDefault();
            void handleSave();
        }
    };

    const onChangeAmount = (id: UUID, v: string) => {
        setForm((prev) => ({ ...prev, [id]: v }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setError(null);
            const entries = accounts.map((a) => ({
                accountId: a.accountId,
                amount: safeToNumber(form[a.accountId]),
            }));
            await onSubmit({ dateIso: dateISO, entries });
            onClose();
        } catch (e: any) {
            setError(e?.message || tr("Failed to save snapshot."));
        } finally {
            setSaving(false);
        }
    };

    const disabled = saving || loading || !activeTeamId;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            onKeyDownCapture={handleKeyDown}   // ← use capture
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWalletOutlinedIcon fontSize="small" />

                {tr("Record treasury snapshot")}
                <Box sx={{
                    flex: 1
                }} />
                <IconButton onClick={onClose} size="small">
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ pt: 2 }}>
                {/* Date row */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
                    <DateTimeField
                        label={tr("Snapshot date")}
                        type="date"
                        value={dateISO}
                        onValueChange={setDateISO}
                        fullWidth
                    />
                    <Chip
                        variant="outlined"
                        size="small"
                        label={tr("{0} account{1}", [accounts.length, accounts.length === 1 ? '' : 's'])}
                        sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
                    />
                </Stack>

                <Divider sx={{ mb: 2 }} />

                {loading ? (
                    <LoadingSpinner sx={{ py: 4, minHeight: 120 }} />
                ) : accounts.length === 0 ? (
                    <Typography variant="body2" sx={{ opacity: 0.75 }}>

                        {tr("No accounts yet. Add some first.")}
                    </Typography>
                ) : (
                    <Stack spacing={1.25}>
                        {accounts.map((a, idx) => {
                            const colorSwatch =
                                a.ownerUsername && a.ownerPrimaryColorHex ? (
                                    <Tooltip title={a.ownerDisplayName ?? a.ownerUsername}>
                                        <Box
                                            sx={{
                                                width: 12,
                                                height: 12,
                                                borderRadius: '3px',
                                                bgcolor: a.ownerPrimaryColorHex,
                                                flex: '0 0 12px',
                                                mr: 1,
                                                border: '1px solid rgba(0,0,0,0.15)',
                                            }}
                                        />
                                    </Tooltip>
                                ) : (
                                    <Box sx={{ width: 12, height: 12, mr: 1 }} />
                                );

                            return (
                                <Stack
                                    key={a.accountId}
                                    direction="row"
                                    spacing={1}
                                    sx={{
                                        alignItems: "center",
                                        width: '100%'
                                    }}>
                                    {colorSwatch}
                                    <Box sx={{ flex: 1, minWidth: 140 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {a.displayName}
                                        </Typography>
                                        {a.ownerUsername ? (
                                            <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                                {a.ownerDisplayName ?? a.ownerUsername}
                                            </Typography>
                                        ) : (
                                            <Typography variant="caption" sx={{ opacity: 0.5 }}>

                                                {tr("No owner")}
                                            </Typography>
                                        )}
                                    </Box>
                                    <TextField
                                        value={form[a.accountId] ?? ''}
                                        onChange={(e) => onChangeAmount(a.accountId, e.target.value)}
                                        size="small"
                                        sx={{ width: 180 }}
                                        inputMode="decimal"
                                        placeholder="0"
                                        inputRef={idx === 0 ? firstInputRef : undefined}
                                        onFocus={idx === 0 ? (e) => (e.target as HTMLInputElement).select() : undefined} // ← select if user refocuses
                                        slotProps={{
                                            input: {
                                                startAdornment: <InputAdornment position="start">€</InputAdornment>,
                                            }
                                        }}
                                    />
                                </Stack>
                            );
                        })}
                    </Stack>
                )}

                {error && (
                    <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                        {error}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={disabled}>

                    {tr("Cancel")}
                </Button>
                <Button onClick={handleSave} variant="contained" disabled={disabled || accounts.length === 0}>
                    {saving ? tr("Saving…") : tr("Save snapshot")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

/* utils */

function safeToNumber(value3?: string): number {
    if (!value3) return 0;
    const num = Number(String(value3).replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
}
