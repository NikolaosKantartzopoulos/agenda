'use client';

import { formatDisplayDate } from '../../../_utils/dateHelpers';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useParams, useRouter } from 'next/navigation';

import HealthPageShell from '../../../_components/HealthPageShell';
import { cellSx } from '../../../_utils/healthColors';
import RouteDetailLayout from '../../../_components/RouteDetailLayout';
import RouteDetailStatsSummary from '../../_components/RouteDetailStatsSummary';
import RouteRideHistoryTable from '../../_components/RouteRideHistoryTable';
import { useRouteDetailPage } from '../../_hooks/useRouteDetailPage';
import type { RouteAggregateMode } from '../../_utils/routeAggregateMode';
import { buildRouteGraphsHref } from '../../_utils/routeParam';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../../_utils/routeColors';
import { healthActions, healthRunningRouteStatLabels } from '../../../_utils/healthUiLabels';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function RouteDetailPage() {
    const router = useRouter();
    const params = useParams();
    const routeKeyParam = typeof params.routeKey === 'string' ? params.routeKey : '';

    const {
        isLoaded,
        isAuthenticated,
        routeLabel,
        stats,
        loading,
        uiError,
        clearError,
        openDay,
        duplicateForToday,
        duplicatingLogDate,
        deleteBikeDate,
        setDeleteBikeDate,
        deletingBike,
        confirmDeleteBike,
    } = useRouteDetailPage(routeKeyParam);
    const [aggregateMode, setAggregateMode] = React.useState<RouteAggregateMode>('median');

    const routeStyle = React.useMemo(() => {
        const map = buildRouteColorIndexMap(routeLabel ? [routeLabel] : []);
        return routeDescriptionCellStyle(routeLabel, map);
    }, [routeLabel]);

    const goBack = () => router.push('/health/running');

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated) {
        return <Alert severity="warning">{tr("Sign in to view route stats.")}</Alert>;
    }

    if (!routeLabel || uiError) {
        return (
            <HealthPageShell>
                <ErrorBanner error={uiError ?? { title: tr("Invalid route"), severity: 'error' }} onClose={clearError} />
                <Button startIcon={<ArrowBackIcon />} onClick={goBack}>
                    {healthRunningRouteStatLabels.backToCycling}
                </Button>
            </HealthPageShell>
        );
    }

    if (!stats || stats.rideCount === 0) {
        return (
            <HealthPageShell>
                <Button startIcon={<ArrowBackIcon />} onClick={goBack} sx={{ alignSelf: 'flex-start' }}>
                    {healthRunningRouteStatLabels.backToCycling}
                </Button>
                <Typography variant="body1" sx={{ mt: 2 }}>
                    {healthRunningRouteStatLabels.pageTitle}
                </Typography>
                <Typography
                    component="p"
                    sx={{ ...cellSx(routeStyle), p: 1.5, borderRadius: 2, display: 'inline-block' }}
                >
                    {routeLabel}
                </Typography>
                <Alert severity="info" sx={{ mt: 2 }}>

                    {tr("No runs found for this route.")}
                </Alert>
            </HealthPageShell>
        );
    }

    return (
        <HealthPageShell>
            <RouteDetailLayout
                activity="running"
                routeLabel={stats.routeLabel}
                rideCount={stats.rideCount}
                routeStyle={routeStyle}
                onBack={goBack}
                graphsHref={buildRouteGraphsHref(stats.routeLabel)}
                aggregateMode={aggregateMode}
                onAggregateModeChange={setAggregateMode}
                summary={<RouteDetailStatsSummary stats={stats} aggregateMode={aggregateMode} />}
                history={
                    <RouteRideHistoryTable
                        rides={stats.rides}
                        onOpenDay={openDay}
                        onDuplicateForToday={duplicateForToday}
                        duplicatingLogDate={duplicatingLogDate}
                        onDeleteBike={setDeleteBikeDate}
                    />
                }
            />
            <Dialog open={!!deleteBikeDate} onClose={() => !deletingBike && setDeleteBikeDate(null)}>
                <DialogTitle>{healthActions.deleteRunConfirm}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">

                        {tr("Remove the run from")} {formatDisplayDate(deleteBikeDate)}{tr("? The rest of the day stays.")}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteBikeDate(null)} disabled={deletingBike}>

                        {tr("Cancel")}
                    </Button>
                    <Button color="error" onClick={() => void confirmDeleteBike()} disabled={deletingBike}>
                        {deletingBike ? tr("Removing…") : tr("Remove run")}
                    </Button>
                </DialogActions>
            </Dialog>
        </HealthPageShell>
    );
}
