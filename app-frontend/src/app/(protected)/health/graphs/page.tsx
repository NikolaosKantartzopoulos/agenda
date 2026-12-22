'use client';

import { translate as tr } from '@/i18n/translate';
import DemoHealthGraphsTourHint from '@/components/demo/DemoHealthGraphsTourHint';
import * as React from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';

import HealthGraphsCharts from './_components/HealthGraphsCharts';
import HealthLogListToolbar from '../_components/HealthLogListToolbar';
import HealthPageShell from '../_components/HealthPageShell';
import { useHealthListPage } from '../_hooks/useHealthListPage';
import { buildHealthExportSettings, copyHealthLogsJson } from '../_utils/healthJsonClipboard';
import {
    healthHints,
    healthRoutesByTimeLabels,
    healthRunningRoutesByTimeLabels,
} from '../_utils/healthUiLabels';
import { buildDefaultRoutesByTimeHref as buildCyclingRoutesHref } from '../cycling/_utils/routeTimeOverview';
import { buildDefaultRoutesByTimeHref as buildRunningRoutesHref } from '../running/_utils/routeTimeOverview';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function HealthGraphsPage() {
    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        from,
        to,
        logs,
        macroRanges,
        userTargets,
        maintenanceCalories,
        targetFiberGrams,
        loading,
        refreshing,
        uiError,
        clearError,
    } = useHealthListPage();

    const exportSettings = React.useMemo(
        () => userTargets ? buildHealthExportSettings(userTargets, macroRanges) : null,
        [userTargets, macroRanges]
    );

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Typography sx={{
                    color: "text.secondary"
                }}>{tr("Sign in with an active team to view charts.")}</Typography>
            </Box>
        );
    }

    return (
        <HealthPageShell>
            {refreshing && <LinearProgress />}
            <HealthLogListToolbar
                routeLinks={[
                    { href: buildCyclingRoutesHref(), label: healthRoutesByTimeLabels.button },
                    { href: buildRunningRoutesHref(), label: healthRunningRoutesByTimeLabels.button },
                ]}
                onCopyJson={logs.length > 0 && exportSettings
                    ? () => void copyHealthLogsJson(logs, from, to, exportSettings)
                    : undefined}
            />
            <DemoHealthGraphsTourHint />
            <ErrorBanner error={uiError} onClose={clearError} />
            <Typography variant="body2" sx={{
                color: "text.secondary"
            }}>
                {healthHints.graphsRange(logs.length, maintenanceCalories)}
            </Typography>
            <HealthGraphsCharts
                logs={logs}
                maintenanceCalories={maintenanceCalories}
                targetFiberGrams={targetFiberGrams}
            />
        </HealthPageShell>
    );
}
