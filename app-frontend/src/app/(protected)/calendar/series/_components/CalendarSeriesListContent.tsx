'use client';

import SearchField from '@/components/SearchField';
import { formatDateTime } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import CreateNewFolderOutlinedIcon from '@mui/icons-material/CreateNewFolderOutlined';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import CalendarFiltersMenu from '../../_components/CalendarFiltersMenu';
import { useCalendarEventViewMode } from '../../_hooks/useCalendarEventViewMode';
import type { useCalendarSeriesListPage } from '../_hooks/useCalendarSeriesListPage';

type Vm = ReturnType<typeof useCalendarSeriesListPage>;

export default function CalendarSeriesListContent(vm: Vm) {
    const pageSearchRef = usePageSearchInputRef();

    const {
        uiError,
        clearError,
        series,
        loading,
        includes,
        setIncludes,
        showPast,
        setShowPast,
        participantFilter,
        setParticipantFilter,
        createOpen,
        newSeriesTitle,
        setNewSeriesTitle,
        createSubmitting,
        bulkDeleteOpen,
        setBulkDeleteOpen,
        bulkDeleting,
        sorted,
        emptySeriesCount,
        goToSeries,
        openCreateDialog,
        closeCreateDialog,
        submitCreateSeries,
        confirmBulkDeleteEmpty,
    } = vm;

    const [actionsAnchorEl, setActionsAnchorEl] = React.useState<HTMLElement | null>(null);
    const actionsOpen = Boolean(actionsAnchorEl);
    const closeActionsMenu = () => setActionsAnchorEl(null);
    const [viewMode, setViewMode] = useCalendarEventViewMode();
    const compact = viewMode === 'compact';

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                width: '100%',
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', width: '100%' }}
            >
                <SearchField
                    label={tr("Search in series title")}
                    value={includes}
                    onValueChange={setIncludes}
                    size="small"
                    inputRef={pageSearchRef}
                    sx={{ flex: 1, minWidth: 0 }}
                />
                <IconButton
                    aria-label={tr("Series list actions")}
                    aria-haspopup="menu"
                    aria-expanded={actionsOpen ? 'true' : undefined}
                    aria-controls={actionsOpen ? 'series-list-actions-menu' : undefined}
                    onClick={(e) => setActionsAnchorEl(e.currentTarget)}
                    sx={{
                        height: 40,
                        width: 40,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '8px',
                        flexShrink: 0,
                        '&:hover': {
                            borderColor: 'text.disabled',
                        },
                    }}
                >
                    <SettingsIcon />
                </IconButton>
                <Menu
                    id="series-list-actions-menu"
                    anchorEl={actionsAnchorEl}
                    open={actionsOpen}
                    onClose={closeActionsMenu}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem
                        onClick={() => {
                            closeActionsMenu();
                            openCreateDialog();
                        }}
                    >
                        <ListItemIcon>
                            <CreateNewFolderOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{tr("New series")}</ListItemText>
                    </MenuItem>
                    <MenuItem
                        disabled={loading || emptySeriesCount === 0}
                        onClick={() => {
                            closeActionsMenu();
                            setBulkDeleteOpen(true);
                        }}
                    >
                        <ListItemIcon>
                            <DeleteSweepOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>
                            {emptySeriesCount > 0
                                ? tr("Delete all empty series ({0})", [emptySeriesCount])
                                : tr("Delete all empty series")}
                        </ListItemText>
                    </MenuItem>
                </Menu>
                <CalendarFiltersMenu
                    showPast={showPast}
                    onShowPastChange={setShowPast}
                    participantFilter={participantFilter}
                    onParticipantFilterChange={setParticipantFilter}
                    hasActiveFilters={!showPast || participantFilter !== "All"}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                />
            </Stack>
            <Dialog open={createOpen} onClose={closeCreateDialog} fullWidth maxWidth="sm">
                <DialogTitle>{tr("New event series")}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label={tr("Series title")}
                        fullWidth
                        value={newSeriesTitle}
                        onChange={(e) => setNewSeriesTitle(e.target.value)}
                        disabled={createSubmitting}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && newSeriesTitle.trim() && !createSubmitting) {
                                e.preventDefault();
                                void submitCreateSeries();
                            }
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={closeCreateDialog} disabled={createSubmitting}>

                        {tr("Cancel")}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => void submitCreateSeries()}
                        disabled={!newSeriesTitle.trim() || createSubmitting}
                    >
                        {createSubmitting ? tr("Creating…") : tr("Create")}
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={bulkDeleteOpen}
                onClose={() => !bulkDeleting && setBulkDeleteOpen(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>{tr("Delete empty series?")}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("This will permanently remove every series that has no events")}
                        {emptySeriesCount > 0 ? tr(" ({0} right now)", [emptySeriesCount]) : ''}{tr(". Series with at least one event are not affected.")}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setBulkDeleteOpen(false)} disabled={bulkDeleting}>

                        {tr("Cancel")}
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => void confirmBulkDeleteEmpty()}
                        disabled={bulkDeleting || emptySeriesCount === 0}
                    >
                        {bulkDeleting ? tr("Deleting…") : tr("Delete empty series")}
                    </Button>
                </DialogActions>
            </Dialog>
            {uiError && (
                <Alert severity={uiError.severity} sx={{ mb: 1 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            {loading && series.length === 0 && <LoadingSpinner sx={{ py: 4 }} />}
            {!loading && series.length === 0 && (
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("No series found for this team.")}
                </Typography>
            )}
            <Stack spacing={compact ? 0.5 : 1}>
                {sorted.map((s) => (
                    <Box
                        key={s.eventSeriesId}
                        onClick={() => goToSeries(s.eventSeriesId)}
                        sx={{
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider',
                            px: 1.25,
                            py: compact ? 0.55 : 0.9,
                            display: 'flex',
                            flexDirection: compact ? 'row' : 'column',
                            alignItems: compact ? 'center' : undefined,
                            gap: compact ? 1 : 0.25,
                            cursor: 'pointer',
                            minWidth: 0,
                            '&:hover': {
                                bgcolor: 'action.hover',
                            },
                        }}
                    >
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                                flex: compact ? 1 : undefined,
                                minWidth: 0,
                            }}
                        >
                            {s.seriesTitle}
                        </Typography>

                        {compact ? (
                            <Typography
                                variant="caption"
                                noWrap
                                sx={{
                                    color: 'text.secondary',
                                    flexShrink: 0,
                                }}
                            >
                                {formatDateTime(s.updatedAt ?? s.createdAt)}
                            </Typography>
                        ) : (
                            <>
                                <Typography variant="caption" sx={{
                                    color: 'text.secondary',
                                }}>
                                    {(s.eventCount ?? 0) === 1
                                        ? tr("1 event")
                                        : tr("{0} events", [s.eventCount ?? 0])}
                                </Typography>

                                <Typography variant="caption" sx={{
                                    color: 'text.secondary',
                                }}>

                                    {tr("Last updated:")} {formatDateTime(s.updatedAt ?? s.createdAt)}
                                </Typography>
                            </>
                        )}
                    </Box>
                ))}
            </Stack>
        </Box>
    );
}
