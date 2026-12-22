'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import HrZonesFields from '../../../_components/HrZonesFields';
import { invalidateHealthDailyLogCache } from '../../../_helpers/invalidateHealthCache';
import { useHealthDailyLogQuery } from '../../../_hooks/useHealthQueries';
import { formatDisplayDate } from '../../../_utils/dateHelpers';
import { healthPageTitles, healthSections } from '../../../_utils/healthUiLabels';
import {
    applyHrZonesToExercise,
    emptyHrZoneForm,
    hrZoneFormFromLog,
    parseHrZoneForm,
    type HrZoneForm,
} from '../../../_utils/hrZonesForm';
import { persistDailyLog } from '../../_utils/upsertDailyLog';
import { useWizardNavigation } from '../../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthNewHrZonesPage() {
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { query, pushStep, router } = useWizardNavigation();
    const { uiError, clearError, handleError } = useHealthError();

    const [form, setForm] = React.useState<HrZoneForm>(emptyHrZoneForm());
    const [clientError, setClientError] = React.useState<string | null>(null);
    const z1InputRef = React.useRef<HTMLInputElement | null>(null);

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username && query.date);
    const logQuery = useHealthDailyLogQuery(activeTeamId, username, query.date, queryEnabled);

    React.useEffect(() => {
        if (logQuery.error) handleError(logQuery.error);
    }, [logQuery.error, handleError]);

    React.useEffect(() => {
        if (logQuery.data) setForm(hrZoneFormFromLog(logQuery.data, 'running'));
    }, [logQuery.data]);

    React.useEffect(() => {
        if (!logQuery.data) return;
        const input = z1InputRef.current;
        if (!input) return;
        input.focus();
        input.select();
    }, [logQuery.data]);

    const saveMutation = useMutation({
        mutationFn: async (formValue: HrZoneForm) => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            const hrZones = parseHrZoneForm(formValue);
            return persistDailyLog(activeTeamId, username, query.date, asyncExisting => {
                if (!asyncExisting?.running) {
                    throw new Error(tr("Save the run before filling heart rate zones."));
                }
                return applyHrZonesToExercise(asyncExisting, hrZones, 'running');
            });
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(tr("Heart rate zones updated"));
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    const saveZones = async () => {
        if (!activeTeamId || !username) return;
        setClientError(null);
        clearError();
        try {
            return await saveMutation.mutateAsync(form);
        } catch (e: unknown) {
            setClientError(e instanceof Error ? e.message : tr("Could not save heart rate zones"));
            return null;
        }
    };

    if (!isLoaded || (queryEnabled && logQuery.isLoading)) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId || !username || !logQuery.data) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Save a run for this date before filling heart rate zones.")}</Typography>
                </Paper>
            </Box>
        );
    }

    const errorMessage = clientError ?? healthErrorMessage(uiError);

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2} sx={{ width: '100%', maxWidth: 480 }}>
                <Typography variant="h6">
                    {healthPageTitles.editHrZones(formatDisplayDate(query.date))}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {healthSections.hrZonesMoving}
                </Typography>
                {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
                <HrZonesFields form={form} onChange={setForm} disabled={saveMutation.isPending} z1InputRef={z1InputRef} />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <Button
                        variant="contained"
                        disabled={saveMutation.isPending}
                        onClick={() => {
                            void saveZones().then((saved) => {
                                if (saved) router.push(`/health/${saved.logDate}`);
                            });
                        }}
                    >
                        {saveMutation.isPending ? tr("Saving…") : tr("Done")}
                    </Button>
                    <Button
                        variant="outlined"
                        disabled={saveMutation.isPending}
                        onClick={() => {
                            void saveZones().then((saved) => {
                                if (saved) {
                                    pushStep('/health/new/meals', { mode: 'update', from: query.from ?? 'run' });
                                }
                            });
                        }}
                    >

                        {tr("Add meals")}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}
