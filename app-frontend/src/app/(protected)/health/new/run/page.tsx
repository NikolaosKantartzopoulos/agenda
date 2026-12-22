'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { useHealthDailyLogQuery } from '../../_hooks/useHealthQueries';
import type { RunningSection } from '../../_types/health-types';
import { buildRunningLlmPrompt } from '../../_utils/healthLogLlm';
import { healthActions, healthPageTitles } from '../../_utils/healthUiLabels';
import HealthLogLlmForm from '../_components/HealthLogLlmForm';
import { isDailyLogNotFound, mergeRunningIntoLog, persistDailyLog } from '../_utils/upsertDailyLog';
import { useWizardNavigation } from '../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthNewRunPage() {
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { uiError, clearError, handleError } = useHealthError();
    const { query, pushStep } = useWizardNavigation();
    const isUpdate = query.mode === 'update';
    const logQuery = useHealthDailyLogQuery(activeTeamId, username, query.date, isUpdate);
    const initialActivity = isUpdate ? logQuery.data?.running : null;
    const loadError = isUpdate && logQuery.isError && !logQuery.data && !isDailyLogNotFound(logQuery.error);
    const promptText = React.useMemo(() => buildRunningLlmPrompt(), []);

    const saveMutation = useMutation({
        mutationFn: async (running: RunningSection) => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            return persistDailyLog(activeTeamId, username, query.date, (existing) =>
                mergeRunningIntoLog(existing, query.date, running)
            );
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(tr("Run saved"));
            pushStep('/health/new/run/hr-zones', {
                mode: 'update',
                from: query.from === 'meals' ? 'meals' : 'run',
            });
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    if (!activeTeamId || !username) {
        return null;
    }

    if (isUpdate && logQuery.isLoading) return <LoadingSpinner centered sx={{ mt: 4 }} />;
    if (loadError) return <Alert severity="error">{tr("Could not load this day’s log")}</Alert>;

    return (
        <Box sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 }, maxWidth: 900, mx: 'auto' }}>
            <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Stack spacing={2}>
                    <Typography variant="h6">{initialActivity ? healthActions.updateRun : healthPageTitles.newLogRun}</Typography>
                    {healthErrorMessage(uiError) ? (
                        <Alert severity="error">{healthErrorMessage(uiError)}</Alert>
                    ) : null}
                    <HealthLogLlmForm
                        key={`${activeTeamId}:${username}:${query.date}:${query.mode}`}
                        initialActivity={initialActivity}
                        variant="running"
                        teamId={activeTeamId}
                        username={username}
                        logDate={query.date}
                        loading={saveMutation.isPending}
                        promptText={promptText}
                        submitLabel={tr("Save run")}
                        onSubmit={async (running) => {
                            clearError();
                            await saveMutation.mutateAsync(running);
                        }}
                    />
                </Stack>
            </Paper>
        </Box>
    );
}
