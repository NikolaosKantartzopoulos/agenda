'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import { createDailyLog } from '../../_api/health-client';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import type { DailyLogDto } from '../../_types/health-types';
import { hasCyclingData } from '../../cycling/_utils/cyclingHelpers';
import { hasCyclingData as hasRunningData } from '../../running/_utils/cyclingHelpers';
import { buildHealthLogLlmPrompt } from '../../_utils/healthLogLlm';
import { healthPageTitles } from '../../_utils/healthUiLabels';
import HealthLogLlmForm from '../_components/HealthLogLlmForm';
import { useWizardNavigation } from '../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthNewLlmPage() {
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { uiError, clearError, handleError } = useHealthError();
    const { query, pushStep, router } = useWizardNavigation();
    const promptText = React.useMemo(() => buildHealthLogLlmPrompt(), []);

    const saveMutation = useMutation({
        mutationFn: async (body: DailyLogDto) => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            return createDailyLog(activeTeamId, username, { ...body, logDate: query.date });
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(tr("Entry created"));
            if (hasCyclingData(saved)) {
                pushStep('/health/new/bike/hr-zones', { mode: 'update', from: 'llm' });
            } else if (hasRunningData(saved)) {
                pushStep('/health/new/run/hr-zones', { mode: 'update', from: 'llm' });
            } else {
                router.push(`/health/${saved.logDate}`);
            }
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    if (!activeTeamId || !username) {
        return null;
    }

    return (
        <Box sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 }, maxWidth: 900, mx: 'auto' }}>
            <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Stack spacing={2}>
                    <Typography variant="h6">{healthPageTitles.newLogLlm}</Typography>
                    {healthErrorMessage(uiError) ? (
                        <Alert severity="error">{healthErrorMessage(uiError)}</Alert>
                    ) : null}
                    <HealthLogLlmForm
                        variant="full"
                        teamId={activeTeamId}
                        username={username}
                        logDate={query.date}
                        loading={saveMutation.isPending}
                        promptText={promptText}
                        submitLabel={tr("Create daily log")}
                        onSubmit={async (request) => {
                            clearError();
                            await saveMutation.mutateAsync(request);
                        }}
                    />
                </Stack>
            </Paper>
        </Box>
    );
}
