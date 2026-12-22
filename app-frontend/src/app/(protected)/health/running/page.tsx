'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Divider,
    LinearProgress,
    Pagination,
    Paper,
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';

import HealthLogListToolbar from '../_components/HealthLogListToolbar';
import HealthPageShell from '../_components/HealthPageShell';
import CyclingRideMobileList from './_components/CyclingRideMobileList';
import CyclingRidesTableBody from './_components/CyclingRidesTableBody';
import CyclingSortableHeaderCell from './_components/CyclingSortableHeaderCell';
import CyclingStatsSummary from './_components/CyclingStatsSummary';
import { useCyclingPage } from './_hooks/useCyclingPage';
import { computeCyclingStats } from './_utils/cyclingHelpers';
import { sortCyclingRides, type CyclingSortColumn } from './_utils/cyclingListSort';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { SortDirection } from '../_utils/healthListSort';
import { computeHealthListStats } from '../_utils/healthListColors';
import { HEALTH_PAGE_SIZE } from '../_utils/healthTableConstants';
import {
    buildHealthExportSettings,
    copyRunningRidesJson,
} from '../_utils/healthJsonClipboard';
import {
    cyclingTableContainerSx,
    healthTableCompactSx,
} from '../_utils/healthTableLayout';
import { buildDefaultRoutesByTimeHref } from './_utils/routeTimeOverview';
import { healthColumnLabels, healthRunningRoutesByTimeLabels } from '../_utils/healthUiLabels';

export default function CyclingPage() {
    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        from,
        to,
        rides,
        macroRanges,
        userTargets,
        hrZoneBpm,
        loading,
        refreshing,
        uiError,
        clearError,
        openDay,
    } = useCyclingPage();

    const [page, setPage] = React.useState(1);
    const [sortColumn, setSortColumn] = React.useState<CyclingSortColumn>('logDate');
    const [sortDirection, setSortDirection] = React.useState<SortDirection>('desc');

    const handleSort = React.useCallback(
        (column: CyclingSortColumn) => {
            setPage(1);
            if (column === sortColumn) {
                setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
            } else {
                setSortColumn(column);
                setSortDirection('asc');
            }
        },
        [sortColumn]
    );

    React.useEffect(() => {
        setPage(1);
    }, [from, to, rides.length]);

    const stats = React.useMemo(() => computeCyclingStats(rides), [rides]);
    const listStats = React.useMemo(() => computeHealthListStats(rides, 'running'), [rides]);

    const sortedRides = React.useMemo(
        () => sortCyclingRides(rides, sortColumn, sortDirection),
        [rides, sortColumn, sortDirection]
    );

    const paginated = React.useMemo(() => {
        const start = (page - 1) * HEALTH_PAGE_SIZE;
        return sortedRides.slice(start, start + HEALTH_PAGE_SIZE);
    }, [sortedRides, page]);

    const pageCount = Math.max(1, Math.ceil(sortedRides.length / HEALTH_PAGE_SIZE));

    const exportSettings = React.useMemo(() => {
        if (!userTargets) return null;
        return buildHealthExportSettings(userTargets, macroRanges);
    }, [userTargets, macroRanges]);

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return <Alert severity="warning">{tr("Sign in and select a team to view running data.")}</Alert>;
    }

    return (
        <HealthPageShell>
                {refreshing && <LinearProgress />}
                <HealthLogListToolbar
                    routeLinks={[{ href: buildDefaultRoutesByTimeHref(), label: healthRunningRoutesByTimeLabels.button }]}
                    onCopyJson={rides.length > 0 && exportSettings
                        ? () => void copyRunningRidesJson(sortedRides, from, to, exportSettings, stats)
                        : undefined}
                />

                <ErrorBanner error={uiError} onClose={clearError} />

                {rides.length > 0 && (
                    <CyclingStatsSummary
                        stats={stats}
                        from={from}
                        to={to}
                        listStats={listStats}
                        hrZoneBpm={hrZoneBpm}
                    />
                )}

                <Divider sx={{ display: { md: 'none' } }} />
                <CyclingRideMobileList
                    rows={paginated}
                    allRidesForStats={rides}
                    hrZoneBpm={hrZoneBpm}
                    onOpenDay={openDay}
                />

                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={cyclingTableContainerSx}
                >
                    <Table size="small" stickyHeader sx={healthTableCompactSx}>
                        <TableHead>
                            <TableRow>
                                <CyclingSortableHeaderCell
                                    column="logDate"
                                    label={healthColumnLabels.date}
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="z1"
                                    label={healthColumnLabels.z1}
                                    align="right"
                                    sectionStart
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="z2"
                                    label={healthColumnLabels.z2}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="z3"
                                    label={healthColumnLabels.z3}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="z4"
                                    label={healthColumnLabels.z4}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="z5"
                                    label={healthColumnLabels.z5}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="avgSpeed"
                                    label={healthColumnLabels.avgSpeed}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="maxSpeed"
                                    label={healthColumnLabels.maxSpeed}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="avgHr"
                                    label={healthColumnLabels.avgHr}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="maxHr"
                                    label={healthColumnLabels.maxHr}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="moving"
                                    label={healthColumnLabels.moving}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="total"
                                    label={healthColumnLabels.total}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="distanceKm"
                                    label={healthColumnLabels.distanceKm}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="caloriesBurned"
                                    label={healthColumnLabels.burned}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="elevation"
                                    label={healthColumnLabels.elevation}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="caloriesPerMin"
                                    label={healthColumnLabels.caloriesPerMin}
                                    align="right"
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                />
                                <CyclingSortableHeaderCell
                                    column="routeDescription"
                                    label={healthColumnLabels.route}
                                    sortColumn={sortColumn}
                                    sortDirection={sortDirection}
                                    onSort={handleSort}
                                    sectionStart
                                    routeColumn
                                />
                            </TableRow>
                        </TableHead>
                        <CyclingRidesTableBody
                            rows={paginated}
                            allRidesForStats={rides}
                            hrZoneBpm={hrZoneBpm}
                            onOpenDay={openDay}
                        />
                    </Table>
                </TableContainer>

                {sortedRides.length > HEALTH_PAGE_SIZE && (
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                        <Pagination
                            count={pageCount}
                            page={page}
                            onChange={(_, p) => {
                                setPage(p);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            color="primary"
                        />
                    </Box>
                )}
        </HealthPageShell>
    );
}
