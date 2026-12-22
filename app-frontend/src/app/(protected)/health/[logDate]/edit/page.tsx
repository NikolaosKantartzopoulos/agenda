'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Button, Paper, Typography } from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import { updateDailyLog } from '../../_api/health-client';
import JsonLogEditor from '../../_components/JsonLogEditor';
import type { DailyLogDto } from '../../_types/health-types';
import { healthPageTitles } from '../../_utils/healthUiLabels';
import LoadingSpinner from '@/components/LoadingSpinner';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { useHealthDailyLogQuery } from '../../_hooks/useHealthQueries';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthEditPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const params = useParams<{ logDate: string }>();
    const logDate = params?.logDate ?? '';
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const [clientError, setClientError] = React.useState<string | null>(null);
    const { uiError, clearError, handleError } = useHealthError();

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username && logDate);
    const logQuery = useHealthDailyLogQuery(activeTeamId, username, logDate, queryEnabled);

    React.useEffect(() => {
        if (logQuery.error) {
            handleError(logQuery.error);
        }
    }, [logQuery.error, handleError]);

    const initialJson = React.useMemo(
        () => (logQuery.data ? JSON.stringify(logQuery.data, null, 2) : ''),
        [logQuery.data]
    );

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
            toast.success(tr("Entry updated"));
            router.push(`/health/${logDate}`);
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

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

    return (
        <>
            <Box sx={{ px: 2, pt: 1 }}>
                <Button variant="text" onClick={() => router.push(`/health/${logDate}`)}>

                    {tr("← Back to entry")}
                </Button>
            </Box>
            <JsonLogEditor
                key={logDate}
                title={`${healthPageTitles.editLog(formatDate(logDate))} (JSON)`}
                initialJson={initialJson || '{}'}
                submitLabel={tr("Save")}
                loading={saveMutation.isPending}
                error={clientError ?? healthErrorMessage(uiError)}
                onSubmit={async (parsed) => {
                    setClientError(null);
                    clearError();
                    const body = parsed as DailyLogDto;
                    if (body.logDate !== logDate) {
                        setClientError(tr("logDate in JSON must match the URL date"));
                        return;
                    }
                    await saveMutation.mutateAsync(body);
                }}
            />
        </>
    );
}
