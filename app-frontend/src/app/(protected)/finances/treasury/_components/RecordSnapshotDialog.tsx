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
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import CloseIcon from '@mui/icons-material/Close';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import { useMeContext } from '@/contexts/me-context';
import { useTreasuryLogic, TreasuryAccountDto, UUID } from '../_hooks/useTreasuryLogic';

type Props = {
    open: boolean;
    onClose: () => void;
    initialAccounts?: TreasuryAccountDto[] | null;
    initialDateISO?: string;
    onSaved?: () => void;
};

export default function RecordSnapshotDialog({
                                                 open,
                                                 onClose,
                                                 initialAccounts,
                                                 initialDateISO,
                                                 onSaved,
                                             }: Props) {
    const { activeTeamId } = useMeContext();
    const logic = useTreasuryLogic(activeTeamId);

    const [loading, setLoading] = React.useState(false);
    const [saving, setSaving] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const [accounts, setAccounts] = React.useState<TreasuryAccountDto[]>([]);
    const [dateISO, setDateISO] = React.useState<string>(() => {
        if (initialDateISO) return initialDateISO;
        const date2 = new Date();
        const mm = String(date2.getMonth() + 1).padStart(2, '0');
        const dd = String(date2.getDate()).padStart(2, '0');
        return `${date2.getFullYear()}-${mm}-${dd}`;
    });

    const [form, setForm] = React.useState<Record<UUID, string>>({});
    const firstAmountRef = React.useRef<HTMLInputElement | null>(null);

    React.useEffect(() => {
        if (!open) return;

        let mounted = true;
        const boot = async () => {
            try {
                setLoading(true);
                setError(null);

                const accs: TreasuryAccountDto[] =
                    initialAccounts ?? (await logic.listAccounts());

                const matrix = await logic.fetchMatrixByDates();
                const latest = logic.prefillLatestValues(accs, matrix);

                const nextForm: Record<UUID, string> = {};
                accs.forEach((a) => {
                    nextForm[a.accountId] = (latest[a.accountId] ?? 0).toString();
                });

                if (mounted) {
                    setAccounts(accs);
                    setForm(nextForm);

                    // Focus first amount field after render
                    setTimeout(() => firstAmountRef.current?.focus(), 120);
                }
            } catch (e: any) {
                if (mounted) setError(e?.message || tr("Failed to load data."));
            } finally {
                if (mounted) setLoading(false);
            }
        };

        void boot();
        return () => {
            mounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, initialAccounts]);

    const onChangeAmount = (id: UUID, v: string) => {
        setForm((prev) => ({ ...prev, [id]: v }));
    };

    const handleSave = async () => {
        if (saving || loading || !activeTeamId || accounts.length === 0) return;
        try {
            setSaving(true);
            setError(null);

            const items = accounts.map((a) => ({
                accountId: a.accountId,
                amount: safeToNumber(form[a.accountId]),
            }));

            await logic.createSnapshotBulk({
                referencesSnapshotDate: dateISO,
                items,
            });

            onSaved?.();
            onClose();
        } catch (e: any) {
            setError(e?.message || tr("Failed to save snapshot."));
        } finally {
            setSaving(false);
        }
    };

    const disabled = saving || loading || !activeTeamId;

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // ignore IME composition
        if ((e.nativeEvent as { isComposing?: boolean })?.isComposing) return;

        if (e.key === 'Enter' && !disabled) {
            e.preventDefault();
            void handleSave();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWalletOutlinedIcon fontSize="small" />

                {tr("Record treasury snapshot")}
                <Box sx={{
                    flex: 1
                }} />
                <IconButton onClick={onClose} size="small" aria-label={tr("Close")}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ pt: 2 }} onKeyDown={handleKeyDown}>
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
                            const ownerBox =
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
                                    {ownerBox}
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
                                        onKeyDown={handleKeyDown}
                                        inputRef={idx === 0 ? firstAmountRef : undefined}
                                        slotProps={{
                                            input: {
                                                startAdornment: (
                                                    <InputAdornment position="start">€</InputAdornment>
                                                ),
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
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={disabled || accounts.length === 0}
                >
                    {saving ? tr("Saving…") : tr("Save snapshot")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

/* utils */
function safeToNumber(value2?: string): number {
    if (!value2) return 0;
    const num = Number(String(value2).replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
}
