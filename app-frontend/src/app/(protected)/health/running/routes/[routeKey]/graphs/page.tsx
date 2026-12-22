'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useParams, useRouter } from 'next/navigation';

import HealthPageShell from '../../../../_components/HealthPageShell';
import { cellSx } from '../../../../_utils/healthColors';
import RouteDetailHero from '../../../../_components/RouteDetailHero';
import RouteGraphsCharts from '../../../_components/RouteGraphsCharts';
import { useRouteGraphsPage } from '../../../_hooks/useRouteGraphsPage';
import type { RouteAggregateMode } from '../../../_utils/routeAggregateMode';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../../../_utils/routeColors';
import { healthRunningRouteGraphLabels, healthRunningRouteStatLabels } from '../../../../_utils/healthUiLabels';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function RouteGraphsPage() {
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
        hrZoneBpm,
        routeHref,
    } = useRouteGraphsPage(routeKeyParam);
    const [aggregateMode, setAggregateMode] = React.useState<RouteAggregateMode>('median');

    const routeStyle = React.useMemo(() => {
        const map = buildRouteColorIndexMap(routeLabel ? [routeLabel] : []);
        return routeDescriptionCellStyle(routeLabel, map);
    }, [routeLabel]);

    const goBackToRoute = () => router.push(routeHref);
    const goBackToCycling = () => router.push('/health/running');

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated) {
        return <Alert severity="warning">{tr("Sign in to view route graphs.")}</Alert>;
    }

    if (!routeLabel || uiError) {
        return (
            <HealthPageShell>
                <ErrorBanner error={uiError ?? { title: tr("Invalid route"), severity: 'error' }} onClose={clearError} />
                <Button startIcon={<ArrowBackIcon />} onClick={goBackToCycling}>
                    {healthRunningRouteStatLabels.backToCycling}
                </Button>
            </HealthPageShell>
        );
    }

    if (!stats || stats.rideCount === 0) {
        return (
            <HealthPageShell>
                <Button startIcon={<ArrowBackIcon />} onClick={goBackToRoute} sx={{ alignSelf: 'flex-start' }}>
                    {healthRunningRouteGraphLabels.backToRoute}
                </Button>
                <Typography variant="body1" sx={{ mt: 2 }}>
                    {healthRunningRouteGraphLabels.pageTitle}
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
            <RouteDetailHero
                activity="running"
                routeLabel={stats.routeLabel}
                rideCount={stats.rideCount}
                routeStyle={routeStyle}
                onBack={goBackToRoute}
                backLabel={healthRunningRouteGraphLabels.backToRoute}
                overline={healthRunningRouteGraphLabels.pageTitle}
                aggregateMode={aggregateMode}
                onAggregateModeChange={setAggregateMode}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {healthRunningRouteGraphLabels.ridesHint(stats.rideCount)}
            </Typography>
            <RouteGraphsCharts
                stats={stats}
                aggregateMode={aggregateMode}
                hrZoneBpm={hrZoneBpm}
                onOpenDay={openDay}
            />
        </HealthPageShell>
    );
}
