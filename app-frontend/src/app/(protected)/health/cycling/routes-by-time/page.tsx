'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert } from '@mui/material';

import RoutesByTimeLayout from '../../_components/RoutesByTimeLayout';
import RouteTimeOverviewList from '../_components/RouteTimeOverviewList';
import { useRoutesByTimePage } from '../_hooks/useRoutesByTimePage';
import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import LoadingSpinner from '@/components/LoadingSpinner';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

const AGGREGATE_MODES = ['median', 'avg'] as const;

export default function RoutesByTimePage() {
    const [aggregateMode, setAggregateMode] = useStoredEnumPreference<RouteAggregateMode>(
        PREF_KEYS.healthCyclingAggregateMode,
        'median',
        AGGREGATE_MODES,
    );
    const {
        isLoaded,
        isAuthenticated,
        from,
        to,
        setFrom,
        setTo,
        minRideCount,
        setMinRideCount,
        routes,
        loading,
        refreshing,
        uiError,
        clearError,
    } = useRoutesByTimePage();

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated) {
        return <Alert severity="warning">{tr("Sign in to view route times.")}</Alert>;
    }

    return (
        <RoutesByTimeLayout
            activity="cycling"
            from={from}
            to={to}
            onFromChange={setFrom}
            onToChange={setTo}
            minRideCount={minRideCount}
            onMinRideCountChange={setMinRideCount}
            aggregateMode={aggregateMode}
            onAggregateModeChange={setAggregateMode}
            refreshing={refreshing}
        >
            <ErrorBanner error={uiError} onClose={clearError} />
            <RouteTimeOverviewList rows={routes} aggregateMode={aggregateMode} />
        </RoutesByTimeLayout>
    );
}
