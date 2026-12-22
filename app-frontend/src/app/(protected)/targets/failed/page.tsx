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
import { getFailedTargets } from '../_api/targets-client';
import { TargetRow } from '../_components/TargetRow';
import { targetQueryKeys } from '../_helpers/targetQueryKeys';
import { targetsQueryOptions } from '../_helpers/targetsQueryOptions';
import { useTargetsMutations } from '../_hooks/useTargetsMutations';
import type { TargetId } from '../_types/targets-types';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function FailedTargetsPage() {
    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();
    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;
    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username;

    const [busyId, setBusyId] = React.useState<TargetId | null>(null);

    const { data: targets = [], isLoading, error } = useQuery({
        queryKey: targetQueryKeys.failed(teamId!, username!),
        queryFn: () => getFailedTargets(teamId!, username!),
        enabled: hasContext,
        ...targetsQueryOptions,
    });

    const { deleteMutation, uiError, clearError } = useTargetsMutations(teamId, username);

    const handleDelete = async (id: TargetId) => {
        if (!hasContext) return;
        setBusyId(id);
        try {
            await deleteMutation.mutateAsync(id);
        } finally {
            setBusyId(null);
        }
    };

    const errorMessage =
        error instanceof Error ? error.message : error ? tr("Failed to load failed goals") : null;

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3 }, width: '100%' }}>
            <Box sx={{
                mb: 2
            }}>
                <Typography variant="body1" component="h1">

                    {tr("Failed long-term goals")}
                </Typography>
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("Goals you marked as failed. They no longer appear on the main Goals page.")}
                </Typography>
            </Box>
            {isLoaded && !hasContext && (
                <Alert severity="info" sx={{ mb: 2 }}>

                    {tr("Sign in with an active team to view failed goals.")}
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

                        {tr("No failed goals")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Long-term goals you mark as failed will appear here.")}
                    </Typography>
                </Paper>
            )}
            {!isLoading && targets.length > 0 && (
                <Stack spacing={2}>
                    {targets.map((t) => (
                        <TargetRow
                            key={t.id}
                            target={t}
                            completed={false}
                            isBusy={busyId === t.id}
                            hasContext={hasContext}
                            onToggle={() => {}}
                            onDelete={handleDelete}
                            variant="failed"
                            failedAtLabel={formatDate(t.failedAt)}
                        />
                    ))}
                </Stack>
            )}
        </Box>
    );
}
