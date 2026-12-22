'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useParams } from 'next/navigation';

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Paper,
    Stack,
    TextField,
    Typography,
    alpha,
    Divider,
} from '@mui/material';

import SaveIcon from '@mui/icons-material/Save';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HistoryIcon from '@mui/icons-material/History';

import { useQueryClient } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import {
    deleteTarget,
    getTarget,
    markTargetComplete,
    removeTargetDate,
    updateTargetDescription,
    updateTargetEmoji,
} from '../_api/targets-client';
import { invalidateTargetsCache } from '../_helpers/invalidateTargetsCache';
import type { TargetDto, TargetId, TargetPeriod } from '../_types/targets-types';

/* helpers */

type RouteParams = { targetId?: string | string[] };

function formatPeriodLabel(p: TargetPeriod | 'WEEKLY'): string {
    return p === 'DAILY' ? tr("Daily") : tr("Long Term");
}

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

function isCompletedForCurrentPeriod(target: TargetDto): boolean {
    const dates = target.successDates ?? [];
    if (target.period === 'DAILY') {
        return dates.includes(todayIso());
    }
    return dates.length > 0;
}

/* page */

export default function EditTargetPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useParams<RouteParams>();
    const rawId = params?.targetId;
    const targetId: TargetId | undefined = Array.isArray(rawId) ? rawId[0] : rawId;

    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();
    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;
    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username && !!targetId;

    const [target, setTarget] = React.useState<TargetDto | null>(null);
    const [description, setDescription] = React.useState('');
    const [emoji, setEmoji] = React.useState('🏆');
    const [loading, setLoading] = React.useState(true);
    const [saving, setSaving] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [pendingDeleteTarget, setPendingDeleteTarget] = React.useState(false);
    const [pendingRemoveDate, setPendingRemoveDate] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (!hasContext) {
            if (isLoaded) setLoading(false);
            return;
        }
        let cancelled = false;
        async function load() {
            setLoading(true);
            try {
                const t = await getTarget(teamId!, username!, targetId!);
                if (!cancelled) {
                    if (t.failedAt) {
                        router.replace('/targets/failed');
                        return;
                    }
                    if (t.period === 'LONG_TERM' && (t.successDates?.length ?? 0) > 0) {
                        router.replace('/targets/completed');
                        return;
                    }
                    setTarget(t);
                    setDescription(t.description);
                    setEmoji(t.emoji || '🏆');
                }
            } catch (e: any) {
                if (!cancelled) setError(e?.message ?? tr("Failed to load target"));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => { cancelled = true; };
    }, [hasContext, teamId, username, targetId, isLoaded, router]);

    const handleSave = async () => {
        if (!hasContext || !target) return;
        setSaving(true);
        try {
            let updated = target;
            if (description.trim() !== target.description) {
                updated = await updateTargetDescription(teamId!, username!, target.id, {
                    description: description.trim(),
                });
            }
            if (emoji.trim() !== (updated.emoji || '🏆')) {
                updated = await updateTargetEmoji(teamId!, username!, updated.id, {
                    emoji: emoji.trim() || '🏆',
                });
            }
            await invalidateTargetsCache(queryClient, teamId!, username!);
            router.push('/targets');
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to save changes"));
            setSaving(false);
        }
    };

    const handleDelete = () => {
        if (!hasContext || !target) return;
        setPendingDeleteTarget(true);
    };

    const confirmDelete = async () => {
        if (!hasContext || !target) return;
        setBusy(true);
        try {
            await deleteTarget(teamId!, username!, target.id);
            await invalidateTargetsCache(queryClient, teamId!, username!);
            setPendingDeleteTarget(false);
            router.push('/targets');
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to delete target"));
            setBusy(false);
        }
    };

    const handleMarkComplete = async () => {
        if (!hasContext || !target) return;
        setBusy(true);
        try {
            const updated = await markTargetComplete(teamId!, username!, target.id);
            setTarget(updated);
            await invalidateTargetsCache(queryClient, teamId!, username!);
            if (target.period === 'LONG_TERM') {
                router.replace('/targets/completed');
            }
        } catch (e: any) {
            setError(e?.message ?? tr("Action failed"));
        } finally {
            setBusy(false);
        }
    };

    const handleRemoveDate = (date: string) => {
        if (!hasContext || !target) return;
        setPendingRemoveDate(date);
    };

    const confirmRemoveDate = async () => {
        if (!hasContext || !target || !pendingRemoveDate) return;
        setBusy(true);
        try {
            const updated = await removeTargetDate(teamId!, username!, target.id, pendingRemoveDate);
            setTarget(updated);
            await invalidateTargetsCache(queryClient, teamId!, username!);
            setPendingRemoveDate(null);
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to remove date"));
        } finally {
            setBusy(false);
        }
    };

    if (loading) return <LoadingSpinner centered sx={{ minHeight: '50vh' }} />;

    const completedToday = target ? isCompletedForCurrentPeriod(target) : false;

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: 6, maxWidth: 800, mx: 'auto' }}>
            {/* Header */}
            <Stack
                direction="row"
                spacing={2}
                sx={{
                    alignItems: "center",
                    mb: 4
                }}>
                <Button
                    onClick={() => router.push('/targets')}
                    sx={{ minWidth: 40, width: 40, height: 40, borderRadius: 2 }}
                    variant="outlined"
                    color="inherit"
                >
                    <ArrowBackIcon fontSize="small" />
                </Button>
                <Typography
                    component="h1"
                    variant="body1"
                    sx={{
                        fontWeight: "800",
                        letterSpacing: "-1px"
                    }}>

                    {tr("Edit Goal")}
                </Typography>
            </Stack>
            {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>{error}</Alert>}
            {!target ? (
                <Alert severity="info">{tr("Target not found.")}</Alert>
            ) : (
                <Stack spacing={5}>
                    {/* Settings Section */}
                    <Box>
                        <Typography
                            variant="subtitle2"
                            gutterBottom
                            sx={{
                                fontWeight: "700",
                                color: "text.secondary",
                                ml: 1
                            }}>

                            {tr("GOAL SETTINGS")}
                        </Typography>
                        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                            <Stack spacing={3}>
                                <TextField
                                    label={tr("Description")}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                />
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{
                                    alignItems: "center"
                                }}>
                                    <TextField
                                        label={tr("Emoji Icon")}
                                        value={emoji}
                                        onChange={(e) => setEmoji(e.target.value)}
                                        sx={{ width: { xs: '100%', sm: 120 }, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                        slotProps={{
                                            htmlInput: { style: { textAlign: 'center', fontSize: '1.2rem' } }
                                        }}
                                    />
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: "text.secondary",
                                                fontWeight: "700",
                                                display: "block",
                                                mb: 0.5
                                            }}>

                                            {tr("FREQUENCY (READ-ONLY)")}
                                        </Typography>
                                        <Chip
                                            label={formatPeriodLabel(target.period)}
                                            variant="outlined"
                                            sx={{ borderRadius: 1.5, fontWeight: 600, px: 1 }}
                                        />
                                    </Box>
                                </Stack>
                            </Stack>
                        </Paper>
                    </Box>

                    {/* History Section */}
                    <Box>
                        <Stack
                            direction="row"
                            sx={{
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 1,
                                px: 1
                            }}>
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: "700",
                                    color: "text.secondary",
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                }}>
                                <HistoryIcon fontSize="small" />  {tr("HISTORY")}
                            </Typography>
                            <Button
                                size="small"
                                variant={completedToday ? 'contained' : 'outlined'}
                                color={completedToday ? 'success' : 'primary'}
                                startIcon={<CheckCircleIcon />}
                                onClick={handleMarkComplete}
                                disabled={busy || (target.period === 'LONG_TERM' && completedToday)}
                                sx={{ borderRadius: 2, fontWeight: 700 }}
                            >
                                {completedToday ? tr("Completed Today") : tr("Mark Today")}
                            </Button>
                        </Stack>
                        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: alpha('#000', 0.01) }}>
                            {target.successDates.length === 0 ? (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: "text.disabled",
                                        textAlign: "center",
                                        py: 2
                                    }}>

                                    {tr("No completions recorded yet.")}
                                </Typography>
                            ) : (
                                <Stack
                                    direction="row"
                                    sx={{
                                        flexWrap: "wrap",
                                        gap: 1.5
                                    }}>
                                    {target.successDates.slice().sort((a, b) => b.localeCompare(a)).map((d) => (
                                        <Chip
                                            key={d}
                                            label={formatDate(d)}
                                            onDelete={() => handleRemoveDate(d)}
                                            deleteIcon={<DeleteOutlinedIcon />}
                                            sx={{
                                                borderRadius: 2,
                                                bgcolor: 'background.paper',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                fontWeight: 500,
                                                '& .MuiChip-deleteIcon': { color: 'error.light', fontSize: 18 }
                                            }}
                                        />
                                    ))}
                                </Stack>
                            )}
                        </Paper>
                    </Box>

                    {/* Final Actions */}
                    <Stack
                        direction="row"
                        spacing={2}
                        sx={{
                            justifyContent: 'space-between',
                            pt: 2,
                        }}
                    >
                        <Button
                            variant="text"
                            color="error"
                            startIcon={<DeleteOutlinedIcon />}
                            onClick={handleDelete}
                            disabled={saving || busy}
                        >

                            {tr("Delete")}
                        </Button>
                        <Stack direction="row" spacing={2}>
                            <Button
                                variant="text"
                                color="inherit"
                                onClick={() => router.push('/targets')}
                                disabled={saving || busy}
                            >

                                {tr("Cancel")}
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                                onClick={handleSave}
                                disabled={saving || busy}
                                sx={{ borderRadius: 3, px: 4, fontWeight: 700 }}
                            >

                                {tr("Save Changes")}
                            </Button>
                        </Stack>
                    </Stack>


                </Stack>
            )}

            <ConfirmDialog
                open={pendingDeleteTarget}
                title={tr("Delete goal?")}
                body={tr("Are you sure you want to delete this goal? This action cannot be undone.")}
                loading={busy}
                onCancel={() => {
                    if (!busy) setPendingDeleteTarget(false);
                }}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />

            <ConfirmDialog
                open={!!pendingRemoveDate}
                title={tr("Remove completion?")}
                body={
                    pendingRemoveDate
                        ? tr("Remove completion for {0}?", [pendingRemoveDate])
                        : tr("Remove this completion?")
                }
                loading={busy}
                onCancel={() => {
                    if (!busy) setPendingRemoveDate(null);
                }}
                onConfirm={() => void confirmRemoveDate()}
                confirmLabel={tr("Remove")}
            />
        </Box>
    );
}
