'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import { getDailyLog, updateDailyLog } from '../../_api/health-client';
import HrZonesFields from '../../_components/HrZonesFields';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { useHealthDailyLogQuery } from '../../_hooks/useHealthQueries';
import type { DailyLogDto } from '../../_types/health-types';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { healthPageTitles, healthSections } from '../../_utils/healthUiLabels';
import {
    applyHrZonesToDailyLog,
    emptyHrZoneForm,
    hrZoneFormFromLog,
    parseHrZoneForm,
    type HrZoneForm,
} from '../../_utils/hrZonesForm';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthHrZonesPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useParams<{ logDate: string }>();
    const logDate = params?.logDate ?? '';
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const [form, setForm] = React.useState<HrZoneForm>(emptyHrZoneForm());
    const [clientError, setClientError] = React.useState<string | null>(null);
    const z1InputRef = React.useRef<HTMLInputElement | null>(null);
    const { uiError, clearError, handleError } = useHealthError();

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username && logDate);
    const logQuery = useHealthDailyLogQuery(activeTeamId, username, logDate, queryEnabled);

    React.useEffect(() => {
        if (logQuery.error) {
            handleError(logQuery.error);
        }
    }, [logQuery.error, handleError]);

    React.useEffect(() => {
        if (logQuery.data) {
            setForm(hrZoneFormFromLog(logQuery.data));
        }
    }, [logQuery.data]);

    React.useEffect(() => {
        if (!logQuery.data) return;
        const input = z1InputRef.current;
        if (!input) return;
        input.focus();
        input.select();
    }, [logQuery.data]);

    const saveMutation = useMutation({
        mutationFn: async (body: DailyLogDto) => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            return updateDailyLog(activeTeamId, username, logDate, body);
        },
        onSuccess: async () => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, logDate);
            }
            toast.success(tr("Heart rate zones updated"));
            router.push(`/health/${logDate}`);
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!activeTeamId || !username) return;
        setClientError(null);
        clearError();
        try {
            const hrZones = parseHrZoneForm(form);
            const current = await getDailyLog(activeTeamId, username, logDate);
            await saveMutation.mutateAsync(applyHrZonesToDailyLog(current, hrZones));
        } catch (e: unknown) {
            setClientError(e instanceof Error ? e.message : tr("Could not save heart rate zones"));
        }
    };

    if (!isLoaded || (queryEnabled && logQuery.isLoading)) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId || !username || !logQuery.data) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Not available.")}</Typography>
                </Paper>
            </Box>
        );
    }

    const errorMessage = clientError ?? healthErrorMessage(uiError);

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2} sx={{ width: '100%', maxWidth: 480 }}>
                <Button
                    variant="text"
                    onClick={() => router.push(`/health/${logDate}`)}
                    sx={{ alignSelf: 'flex-start', px: 0 }}
                >

                    {tr("← Back to entry")}
                </Button>
                <Typography variant="h6">{healthPageTitles.editHrZones(formatDisplayDate(logDate))}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {healthSections.hrZonesMoving}
                </Typography>
                {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
                <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
                    <Stack spacing={1.5}>
                        <HrZonesFields
                            form={form}
                            onChange={setForm}
                            disabled={saveMutation.isPending}
                            z1InputRef={z1InputRef}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={saveMutation.isPending}
                        >
                            {saveMutation.isPending ? tr("Saving…") : tr("Submit")}
                        </Button>
                    </Stack>
                </Box>
            </Stack>
        </Box>
    );
}
