'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useQuery } from '@tanstack/react-query';

import {
    Alert,
    Box,
    Paper,
    Stack,
    Typography,
} from '@mui/material';

import { useMeContext } from '@/contexts/me-context';
import { getCompletedTargets } from '../_api/targets-client';
import { TargetRow } from '../_components/TargetRow';
import { targetQueryKeys } from '../_helpers/targetQueryKeys';
import { targetsQueryOptions } from '../_helpers/targetsQueryOptions';
import {
    completionKeyForToggle,
    useTargetsMutations,
} from '../_hooks/useTargetsMutations';
import type { TargetDto, TargetId } from '../_types/targets-types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

function formatCompletedAt(target: TargetDto): string {
    return formatDate(target.successDates?.at(-1));
}

export default function CompletedTargetsPage() {
    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();
    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;
    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username;

    const [busyId, setBusyId] = React.useState<TargetId | null>(null);

    const { data: targets = [], isLoading, error } = useQuery({
        queryKey: targetQueryKeys.completed(teamId!, username!),
        queryFn: () => getCompletedTargets(teamId!, username!),
        enabled: hasContext,
        ...targetsQueryOptions,
    });

    const { removeDateMutation, deleteMutation, uiError, clearError } = useTargetsMutations(teamId, username);

    const handleMarkIncomplete = async (target: TargetDto) => {
        if (!hasContext) return;
        const key = completionKeyForToggle(target, target.successDates[0] ?? '');
        setBusyId(target.id);
        try {
            await removeDateMutation.mutateAsync({ targetId: target.id, dateIso: key });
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

    const errorMessage =
        error instanceof Error ? error.message : error ? tr("Failed to load completed goals") : null;

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3 }, width: '100%' }}>
            <Box sx={{
                mb: 2
            }}>
                <Typography variant="body1" component="h1">

                    {tr("Completed long-term goals")}
                </Typography>
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("Goals you marked as done. They no longer appear on the main Goals page.")}
                </Typography>
            </Box>
            {isLoaded && !hasContext && (
                <Alert severity="info" sx={{ mb: 2 }}>

                    {tr("Sign in with an active team to view completed goals.")}
                </Alert>
            )}
            {errorMessage && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {errorMessage}
                </Alert>
            )}
            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ mb: 2 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}
            {isLoading && <LoadingSpinner centered />}
            {!isLoading && hasContext && targets.length === 0 && !errorMessage && (
                <Paper
                    sx={{
                        p: 3,
                        textAlign: 'center',
                        borderStyle: 'dashed',
                        borderColor: 'divider',
                    }}
                >
                    <Typography variant="subtitle2" gutterBottom>

                        {tr("No completed goals")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Long-term goals you complete will appear here.")}
                    </Typography>
                </Paper>
            )}
            {!isLoading && targets.length > 0 && (
                <Stack spacing={2}>
                    {targets.map((t) => (
                        <TargetRow
                            key={t.id}
                            target={t}
                            completed
                            isBusy={busyId === t.id}
                            hasContext={hasContext}
                            onToggle={handleMarkIncomplete}
                            onDelete={handleDelete}
                            variant="completed"
                            completedAtLabel={formatCompletedAt(t)}
                        />
                    ))}
                </Stack>
            )}

            <ConfirmDialog
                open={!!pendingDeleteId}
                title={tr("Delete completed goal?")}
                body={tr("Delete this completed goal permanently?")}
                loading={busyId === pendingDeleteId}
                onCancel={cancelDelete}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
