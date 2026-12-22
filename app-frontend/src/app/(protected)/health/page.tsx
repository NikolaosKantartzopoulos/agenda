'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    LinearProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Pagination,
    Paper,
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import HealthDietStatsSummary from './_components/HealthDietStatsSummary';
import HealthLogsTableBody from './_components/HealthLogsTableBody';
import HealthLogListToolbar from './_components/HealthLogListToolbar';
import HealthLogMobileList from './_components/HealthLogMobileList';
import HealthPageShell from './_components/HealthPageShell';
import SetWeightDialog from './_components/SetWeightDialog';
import SortableHeaderCell from './_components/SortableHeaderCell';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import { useHealthListPage } from './_hooks/useHealthListPage';
import type { DailyLogDto } from './_types/health-types';
import {
    type HealthSortColumn,
    type SortDirection,
    sortHealthLogs,
} from './_utils/healthListSort';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
    buildHealthExportSettings,
    copyHealthLogsJson,
} from './_utils/healthJsonClipboard';
import { HEALTH_PAGE_SIZE } from './_utils/healthTableConstants';
import {
    healthListTableMinWidthPx,
    healthTableCompactSx,
    healthTableContainerSx,
} from './_utils/healthTableLayout';
import { computeHealthDietStats } from './_utils/healthDietStats';
import { computeHealthListStats } from './_utils/healthListColors';
import { buildDefaultRoutesByTimeHref as buildCyclingRoutesHref } from './cycling/_utils/routeTimeOverview';
import { buildDefaultRoutesByTimeHref as buildRunningRoutesHref } from './running/_utils/routeTimeOverview';
import { healthActions, healthColumnLabels, healthPageTitles, healthRoutesByTimeLabels, healthRunningRoutesByTimeLabels } from './_utils/healthUiLabels';
import { formatDisplayDate } from './_utils/dateHelpers';

export default function HealthListPage() {
    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        username,
        from,
        to,
        logs,
        macroRanges,
        userTargets,
        maintenanceCalories,
        loading,
        refreshing,
        uiError,
        clearError,
        handleView,
        handleEdit,
        handleAddMeals,
        handleAddBike,
        handleUpdateBike,
        handleAddRun,
        handleUpdateRun,
        deleteDate,
        setDeleteDate,
        confirmDelete,
        deleting,
        deleteBikeDate,
        setDeleteBikeDate,
        confirmDeleteBike,
        deletingBike,
        deleteRunDate,
        setDeleteRunDate,
        confirmDeleteRun,
        deletingRun,
        emptyMealsDate,
        setEmptyMealsDate,
        confirmEmptyMeals,
        emptyingMeals,
    } = useHealthListPage();

    const [weightEntry, setWeightEntry] = React.useState<DailyLogDto | null>(null);
    const [page, setPage] = React.useState(1);
    const [sortColumn, setSortColumn] = React.useState<HealthSortColumn>('logDate');
    const [sortDirection, setSortDirection] = React.useState<SortDirection>('desc');

    const handleSort = React.useCallback(
        (column: HealthSortColumn) => {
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
    }, [from, to, logs.length]);

    const sortedLogs = React.useMemo(
        () => sortHealthLogs(logs, sortColumn, sortDirection, maintenanceCalories),
        [logs, sortColumn, sortDirection, maintenanceCalories]
    );

    const paginated = React.useMemo(() => {
        const start = (page - 1) * HEALTH_PAGE_SIZE;
        return sortedLogs.slice(start, start + HEALTH_PAGE_SIZE);
    }, [sortedLogs, page]);

    const exportSettings = React.useMemo(() => {
        if (!userTargets) return null;
        return buildHealthExportSettings(userTargets, macroRanges);
    }, [userTargets, macroRanges]);

    const dietStats = React.useMemo(
        () => computeHealthDietStats(logs, maintenanceCalories),
        [logs, maintenanceCalories]
    );

    const listStats = React.useMemo(() => computeHealthListStats(logs), [logs]);

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480 }}>
                    <Typography variant="body1">{tr("Not available")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Sign in with an active team to view health logs.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    const sortProps = { sortColumn, sortDirection, onSort: handleSort };

    return (
        <HealthPageShell>
            {refreshing && <LinearProgress />}
            <HealthLogListToolbar
                title={healthPageTitles.logs}
                routeLinks={[
                    { href: buildCyclingRoutesHref(), label: healthRoutesByTimeLabels.button },
                    { href: buildRunningRoutesHref(), label: healthRunningRoutesByTimeLabels.button },
                ]}
                onCopyJson={logs.length > 0 && exportSettings
                    ? () => void copyHealthLogsJson(sortedLogs, from, to, exportSettings)
                    : undefined}
            />
            <ErrorBanner error={uiError} onClose={clearError} />
            {logs.length > 0 && (
                <HealthDietStatsSummary
                    stats={dietStats}
                    maintenanceCalories={maintenanceCalories}
                    macroRanges={macroRanges}
                    listStats={listStats}
                />
            )}
            <Divider sx={{ display: { md: 'none' } }} />
            <HealthLogMobileList
                rows={paginated}
                macroRanges={macroRanges}
                maintenanceCalories={maintenanceCalories}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={setDeleteDate}
                onAddMeals={handleAddMeals}
                onEmptyMeals={setEmptyMealsDate}
                onSetWeight={setWeightEntry}
                onAddBike={handleAddBike}
                onUpdateBike={handleUpdateBike}
                onDeleteBike={setDeleteBikeDate}
                onAddRun={handleAddRun}
                onUpdateRun={handleUpdateRun}
                onDeleteRun={setDeleteRunDate}
            />
            <TableContainer sx={healthTableContainerSx}>
                <Table
                    size="small"
                    stickyHeader
                    sx={{
                        ...healthTableCompactSx,
                        minWidth: healthListTableMinWidthPx(false),
                    }}
                >
                    <TableHead>
                        <TableRow>
                            <SortableHeaderCell
                                column="logDate"
                                label={healthColumnLabels.date}
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="weight"
                                label={healthColumnLabels.weight}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="consumed"
                                label={healthColumnLabels.consumed}
                                align="right"
                                sectionStart
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="burned"
                                label={healthColumnLabels.burned}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="net"
                                label={healthColumnLabels.net}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="balance"
                                label={healthColumnLabels.balance}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="carbs"
                                label={healthColumnLabels.carbs}
                                align="right"
                                sectionStart
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="protein"
                                label={healthColumnLabels.protein}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="fat"
                                label={healthColumnLabels.fat}
                                align="right"
                                {...sortProps}
                            />
                            <SortableHeaderCell
                                column="fiber"
                                label={healthColumnLabels.fiber}
                                align="right"
                                {...sortProps}
                            />
                            <TableCell align="right" sx={{ py: 0.75, px: 1 }}>

                                {tr("Actions")}
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <HealthLogsTableBody
                        rows={paginated}
                        allLogsForStats={logs}
                        macroRanges={macroRanges}
                        maintenanceCalories={maintenanceCalories}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={setDeleteDate}
                        onAddMeals={handleAddMeals}
                        onEmptyMeals={setEmptyMealsDate}
                        onSetWeight={setWeightEntry}
                        onAddBike={handleAddBike}
                        onUpdateBike={handleUpdateBike}
                        onDeleteBike={setDeleteBikeDate}
                        onAddRun={handleAddRun}
                        onUpdateRun={handleUpdateRun}
                        onDeleteRun={setDeleteRunDate}
                    />
                </Table>
            </TableContainer>
            {sortedLogs.length > HEALTH_PAGE_SIZE && (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        mt: 1
                    }}>
                    <Pagination
                        count={Math.ceil(sortedLogs.length / HEALTH_PAGE_SIZE)}
                        page={page}
                        onChange={(_, v) => {
                            setPage(v);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        color="primary"
                    />
                </Box>
            )}
            <Dialog open={!!deleteDate} onClose={() => !deleting && setDeleteDate(null)}>
                <DialogTitle>{healthActions.deleteEntry}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">{tr("Delete log for")} {formatDisplayDate(deleteDate)}?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDate(null)} disabled={deleting}>

                        {tr("Cancel")}
                    </Button>
                    <Button color="error" onClick={() => void confirmDelete()} disabled={deleting}>
                        {deleting ? tr("Deleting…") : tr("Delete")}
                    </Button>
                </DialogActions>
            </Dialog>
            {weightEntry && username && (
                <SetWeightDialog
                    key={weightEntry.logDate}
                    teamId={activeTeamId}
                    username={username}
                    logDate={weightEntry.logDate}
                    weight={weightEntry.weight}
                    onClose={() => setWeightEntry(null)}
                />
            )}
            <Dialog open={!!emptyMealsDate} onClose={() => !emptyingMeals && setEmptyMealsDate(null)}>
                <DialogTitle>{healthActions.emptyMealsConfirm}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">

                        {tr("Clear meals from")} {formatDisplayDate(emptyMealsDate)}{tr("? Calories, macros, and diet text go to empty. Weight, cycling, and running stay.")}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEmptyMealsDate(null)} disabled={emptyingMeals}>

                        {tr("Cancel")}
                    </Button>
                    <Button color="error" onClick={() => void confirmEmptyMeals()} disabled={emptyingMeals}>
                        {emptyingMeals ? tr("Clearing…") : tr("Clear meals")}
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog open={!!deleteBikeDate} onClose={() => !deletingBike && setDeleteBikeDate(null)}>
                <DialogTitle>{healthActions.deleteBikeConfirm}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">

                        {tr("Remove the bike ride from")} {formatDisplayDate(deleteBikeDate)}{tr("? The rest of the day stays.")}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteBikeDate(null)} disabled={deletingBike}>

                        {tr("Cancel")}
                    </Button>
                    <Button color="error" onClick={() => void confirmDeleteBike()} disabled={deletingBike}>
                        {deletingBike ? tr("Removing…") : tr("Remove ride")}
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog open={!!deleteRunDate} onClose={() => !deletingRun && setDeleteRunDate(null)}>
                <DialogTitle>{healthActions.deleteRunConfirm}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">

                        {tr("Remove the run from")} {formatDisplayDate(deleteRunDate)}{tr("? The rest of the day stays.")}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteRunDate(null)} disabled={deletingRun}>

                        {tr("Cancel")}
                    </Button>
                    <Button color="error" onClick={() => void confirmDeleteRun()} disabled={deletingRun}>
                        {deletingRun ? tr("Removing…") : tr("Remove run")}
                    </Button>
                </DialogActions>
            </Dialog>
        </HealthPageShell>
    );
}
