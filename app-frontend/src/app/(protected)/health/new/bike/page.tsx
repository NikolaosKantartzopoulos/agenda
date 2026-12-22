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
import type { CyclingSection } from '../../_types/health-types';
import { buildCyclingLlmPrompt } from '../../_utils/healthLogLlm';
import { healthActions, healthPageTitles } from '../../_utils/healthUiLabels';
import HealthLogLlmForm from '../_components/HealthLogLlmForm';
import { isDailyLogNotFound, mergeCyclingIntoLog, persistDailyLog } from '../_utils/upsertDailyLog';
import { useWizardNavigation } from '../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthNewBikePage() {
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { uiError, clearError, handleError } = useHealthError();
    const { query, pushStep } = useWizardNavigation();
    const isUpdate = query.mode === 'update';
    const logQuery = useHealthDailyLogQuery(activeTeamId, username, query.date, isUpdate);
    const initialActivity = isUpdate ? logQuery.data?.cycling : null;
    const loadError = isUpdate && logQuery.isError && !logQuery.data && !isDailyLogNotFound(logQuery.error);
    const promptText = React.useMemo(() => buildCyclingLlmPrompt(), []);

    const saveMutation = useMutation({
        mutationFn: async (cycling: CyclingSection) => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            return persistDailyLog(activeTeamId, username, query.date, (existing) =>
                mergeCyclingIntoLog(existing, query.date, cycling)
            );
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(tr("Ride saved"));
            pushStep('/health/new/bike/hr-zones', {
                mode: 'update',
                from: query.from === 'meals' ? 'meals' : 'bike',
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
                    <Typography variant="h6">{initialActivity ? healthActions.updateBike : healthPageTitles.newLogBike}</Typography>
                    {healthErrorMessage(uiError) ? (
                        <Alert severity="error">{healthErrorMessage(uiError)}</Alert>
                    ) : null}
                    <HealthLogLlmForm
                        key={`${activeTeamId}:${username}:${query.date}:${query.mode}`}
                        initialActivity={initialActivity}
                        variant="cycling"
                        teamId={activeTeamId}
                        username={username}
                        logDate={query.date}
                        loading={saveMutation.isPending}
                        promptText={promptText}
                        submitLabel={tr("Save ride")}
                        onSubmit={async (cycling) => {
                            clearError();
                            await saveMutation.mutateAsync(cycling);
                        }}
                    />
                </Stack>
            </Paper>
        </Box>
    );
}
