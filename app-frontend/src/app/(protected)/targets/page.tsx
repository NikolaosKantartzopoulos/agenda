'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';

import {
    Alert,
    Box,
    Button,
    IconButton,
    Paper,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useQuery } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';

import { getTargets } from './_api/targets-client';
import type { TargetDto, TargetId, TargetPeriod } from './_types/targets-types';
import { TargetRow } from '@/app/(protected)/targets/_components/TargetRow';
import { targetQueryKeys } from './_helpers/targetQueryKeys';
import { targetsQueryOptions } from './_helpers/targetsQueryOptions';
import {
    completionKeyForToggle,
    filterMainListTargets,
    isCompletedForDate,
} from './_helpers/targetCompletion';
import { useTargetsMutations } from './_hooks/useTargetsMutations';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

type PeriodFilter = 'ALL' | TargetPeriod;

const PERIOD_FILTERS = ['ALL', 'DAILY', 'LONG_TERM'] as const;

/** yyyy-MM-dd for today */
function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

function getDefaultDateFrom(): string {
    // We want to toggle the day we see → default to *today*.
    return todayIso();
}

/** shift an ISO date (yyyy-MM-dd) by delta days */
function shiftIsoDate(iso: string | undefined, deltaDays: number): string {
    const base = iso && iso.length >= 10 ? new Date(iso) : new Date();
    const d = new Date(base);
    d.setDate(base.getDate() + deltaDays);
    return d.toISOString().slice(0, 10);
}

function sortTargetsByDescription(targets: TargetDto[]): TargetDto[] {
    return [...targets].sort((a, b) =>
        (a.description ?? '').toLowerCase().localeCompare((b.description ?? '').toLowerCase())
    );
}

export default function TargetsHomePage() {
    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;

    const [periodFilter, setPeriodFilter] = useStoredEnumPreference<PeriodFilter>(
        PREF_KEYS.targetsHomePeriodFilter,
        'ALL',
        PERIOD_FILTERS,
    );
    const [dateFrom, setDateFrom] = React.useState<string>(getDefaultDateFrom());
    const [busyId, setBusyId] = React.useState<TargetId | null>(null);

    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username;

    const periodParam =
        periodFilter === 'ALL'
            ? undefined
            : periodFilter === 'LONG_TERM'
              ? 'longterm'
              : periodFilter.toLowerCase();

    const listParams = { period: periodParam, dateFrom: dateFrom || undefined };

    const {
        data: targets = [],
        isLoading: loading,
        error: queryError,
    } = useQuery({
        queryKey: targetQueryKeys.list(teamId!, username!, listParams),
        queryFn: () =>
            getTargets(teamId!, username!, {
                period: periodParam as 'daily' | 'longterm' | undefined,
                dateFrom: dateFrom || undefined,
            }),
        enabled: hasContext,
        ...targetsQueryOptions,
    });

    const error =
        queryError instanceof Error
            ? queryError.message
            : queryError
              ? tr("Failed to load targets")
              : null;

    const {
        markFailedMutation,
        markCompleteMutation,
        removeDateMutation,
        deleteMutation,
        uiError,
        clearError,
    } = useTargetsMutations(teamId, username);

    const handlePeriodChange = (
        _event: React.MouseEvent<HTMLElement>,
        value: PeriodFilter | null
    ) => {
        if (!value) return;
        setPeriodFilter(value);
    };

    const handleShiftDateFrom = (delta: number) => {
        setDateFrom(prev => shiftIsoDate(prev, delta));
    };

    const handleMarkFailed = async (target: TargetDto) => {
        if (!hasContext || target.period !== 'LONG_TERM') return;

        setBusyId(target.id);
        try {
            await markFailedMutation.mutateAsync(target.id);
        } finally {
            setBusyId(null);
        }
    };

    const [pendingDeleteId, setPendingDeleteId] = React.useState<TargetId | null>(null);

    const handleDelete = (id: TargetId) => {
        if (!hasContext) return;
        setPendingDeleteId(id);
    };

    const cancelDelete = () => {
        if (busyId !== pendingDeleteId) setPendingDeleteId(null);
    };

    const confirmDelete = async () => {
        if (!hasContext || !pendingDeleteId) return;
        setBusyId(pendingDeleteId);
        try {
            await deleteMutation.mutateAsync(pendingDeleteId);
            setPendingDeleteId(null);
        } finally {
            setBusyId(null);
        }
    };

    /** toggle success for the *selected* date (dateFrom or today) */
    const handleToggleToday = async (target: TargetDto) => {
        if (!hasContext) return;

        const referenceIso = dateFrom || todayIso();
        const completed = isCompletedForDate(target, referenceIso);

        setBusyId(target.id);
        try {
            if (completed) {
                const key = completionKeyForToggle(target, referenceIso);
                await removeDateMutation.mutateAsync({ targetId: target.id, dateIso: key });
            } else {
                await markCompleteMutation.mutateAsync({
                    targetId: target.id,
                    dateIso: referenceIso,
                });
            }
        } finally {
            setBusyId(null);
        }
    };

    const showAuthInfo =
        isLoaded && (!isAuthenticated || !teamId || !username);

    const referenceIso = dateFrom || todayIso();

    const visibleTargets = filterMainListTargets(targets, referenceIso);
    const hasVisibleTargets = visibleTargets.length > 0;
    const allDoneForDay =
        !loading && hasContext && targets.length > 0 && !hasVisibleTargets;

    const dailyTargets = sortTargetsByDescription(
        visibleTargets.filter((t) => t.period === 'DAILY')
    );
    const longTermTargets = sortTargetsByDescription(
        visibleTargets.filter((t) => t.period === 'LONG_TERM')
    );

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3 }, width: '100%' }}>
            {/* Header */}
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2
                }}>
                <Box>
                    <Typography variant="body1" component="h1">

                        {tr("Goals")}
                    </Typography>
                    {/*<Typography variant="body2" color="text.secondary">*/}
                    {/*    Track daily, weekly, and long-term goals. A day or week is red unless you mark it*/}
                    {/*    as completed.*/}
                    {/*</Typography>*/}
                </Box>
                <Button
                    component={Link}
                    href="/targets/create"
                    variant="contained"
                    startIcon={<AddCircleOutlinedIcon />}
                    sx={{ whiteSpace: 'nowrap' }}
                    disabled={!hasContext}
                >

                    {tr("Add")}
                </Button>
            </Stack>
            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ mb: 2 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}
            {showAuthInfo && (
                <Alert severity="info" sx={{ mb: 2 }}>
                    {(!isAuthenticated && tr("You need to be logged in to manage targets.")) ||
                        (!teamId && tr("Select a team to manage its targets.")) ||
                        (!username && tr("Unable to determine current user."))}
                </Alert>
            )}
            {/* Filters */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                        alignItems: { xs: 'stretch', sm: 'center' },
                        justifyContent: "space-between"
                    }}>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            alignItems: "center",
                            flexWrap: "wrap"
                        }}>
                        <Typography variant="body2" sx={{ mr: 1 }}>

                            {tr("Period:")}
                        </Typography>
                        <ToggleButtonGroup
                            value={periodFilter}
                            exclusive
                            size="small"
                            onChange={handlePeriodChange}
                        >
                            <ToggleButton value="ALL">{tr("All")}</ToggleButton>
                            <ToggleButton value="DAILY">{tr("Daily")}</ToggleButton>
                            {/*<ToggleButton value="WEEKLY">Weekly</ToggleButton>*/}
                            <ToggleButton value="LONG_TERM">{tr("Long-term")}</ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{
                        alignItems: "center"
                    }}>
                        <IconButton
                            size="small"
                            onClick={() => handleShiftDateFrom(-1)}
                            disabled={loading || !hasContext}
                        >
                            <ChevronLeftIcon fontSize="small" />
                        </IconButton>

                        <DateTimeField
                            size="small"
                            type="date"
                            label={tr("From")}
                            value={dateFrom}
                            onValueChange={setDateFrom}
                        />

                        {/* Go to today */}
                        <Button
                            size="small"
                            variant="outlined"
                            sx={{ whiteSpace: 'nowrap' }}
                            onClick={() => setDateFrom(todayIso())}
                            disabled={loading || !hasContext}
                        >

                            {tr("Today")}
                        </Button>

                        <IconButton
                            size="small"
                            onClick={() => handleShiftDateFrom(1)}
                            disabled={loading || !hasContext}
                        >
                            <ChevronRightIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                </Stack>
            </Paper>
            {/* Error + Loading */}
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}
            {loading && <LoadingSpinner centered />}
            {!loading && allDoneForDay && !error && (
                <Paper
                    sx={{
                        p: 3,
                        textAlign: 'center',
                        borderStyle: 'dashed',
                        borderColor: 'divider',
                    }}
                >
                    <Typography variant="subtitle2" gutterBottom>

                        {tr("All done for")} {formatDate(referenceIso)}
                    </Typography>
                    <Typography variant="body2" gutterBottom sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Every active goal is complete for this day. Open Completed for finished long-term goals.")}
                    </Typography>
                    <Button
                        component={Link}
                        href="/targets/completed"
                        variant="outlined"
                        color="success"
                        sx={{ mt: 1 }}
                    >

                        {tr("Completed goals")}
                    </Button>
                </Paper>
            )}
            {!loading && !hasVisibleTargets && !allDoneForDay && !error && hasContext && (
                <Paper
                    sx={{
                        p: 3,
                        textAlign: 'center',
                        borderStyle: 'dashed',
                        borderColor: 'divider',
                    }}
                >
                    <Typography variant="subtitle2" gutterBottom>

                        {tr("No goals yet")}
                    </Typography>
                    <Typography variant="body2" gutterBottom sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Create your first goal to start tracking habits and long-term goals.")}
                    </Typography>
                    <Button
                        component={Link}
                        href="/targets/create"
                        variant="outlined"
                        startIcon={<AddCircleOutlinedIcon />}
                        sx={{ mt: 1 }}
                        disabled={!hasContext}
                    >

                        {tr("Create target")}
                    </Button>
                </Paper>
            )}
            {!loading && hasVisibleTargets && (
                <Stack spacing={3}>
                    {dailyTargets.length > 0 && (
                        <Box>
                            <Typography variant="body1" sx={{ mb: 1 }}>

                                {tr("Daily goals")}
                            </Typography>
                            <Stack spacing={2}>
                                {dailyTargets.map(t => (
                                    <TargetRow
                                        key={t.id}
                                        target={t}
                                        completed={isCompletedForDate(t, referenceIso)}
                                        isBusy={busyId === t.id}
                                        hasContext={hasContext}
                                        onToggle={handleToggleToday}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </Stack>
                        </Box>
                    )}
                    {longTermTargets.length > 0 && (
                        <Box>
                            <Typography variant="body1" sx={{ mb: 1 }}>

                                {tr("Long-term goals")}
                            </Typography>
                            <Stack spacing={2}>
                                {longTermTargets.map(t => (
                                    <TargetRow
                                        key={t.id}
                                        target={t}
                                        completed={isCompletedForDate(t, referenceIso)}
                                        isBusy={busyId === t.id}
                                        hasContext={hasContext}
                                        onToggle={handleToggleToday}
                                        onDelete={handleDelete}
                                        onMarkFailed={handleMarkFailed}
                                    />
                                ))}
                            </Stack>
                        </Box>
                    )}
                </Stack>
            )}

            <ConfirmDialog
                open={!!pendingDeleteId}
                title={tr("Delete target?")}
                body={tr("This cannot be undone.")}
                loading={busyId === pendingDeleteId}
                onCancel={cancelDelete}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
