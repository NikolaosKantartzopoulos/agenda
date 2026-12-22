'use client';

import SearchField from '@/components/SearchField';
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
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SettingsIcon from '@mui/icons-material/Settings';
import { EventCard } from '../../../_components/EventCard';
import CalendarFiltersMenu from '../../../_components/CalendarFiltersMenu';
import { useCalendarEventViewMode } from '../../../_hooks/useCalendarEventViewMode';
import type { useCalendarSeriesDetailPage } from '../_hooks/useCalendarSeriesDetailPage';

type Vm = ReturnType<typeof useCalendarSeriesDetailPage>;

export default function CalendarSeriesDetailContent(vm: Vm) {
    const pageSearchRef = usePageSearchInputRef();
    const translate = useT();

    const {
        uiError,
        clearError,
        series,
        events,
        totalEventCount,
        pastFilteredCount,
        includes,
        setIncludes,
        loading,
        pastFilter,
        setPastFilter,
        participantFilter,
        setParticipantFilter,
        colorForUser,
        now,
        renameOpen,
        renameDraft,
        setRenameDraft,
        renameSubmitting,
        onAddEventClick,
        onViewEvent,
        onEditEvent,
        onDeleteEvent,
        onToggleMarkedForDeletion,
        onDeleteSeriesClick,
        pendingDeleteEvent,
        cancelDeleteEvent,
        confirmDeleteEvent,
        pendingDeleteSeries,
        cancelDeleteSeries,
        confirmDeleteSeries,
        deleteLoading,
        onEditSeriesTitleClick,
        closeRenameDialog,
        submitRenameSeries,
        handleTransferEvent,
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
                    label={translate('common.search')}
                    value={includes}
                    onValueChange={setIncludes}
                    size="small"
                    inputRef={pageSearchRef}
                    sx={{ flex: 1, minWidth: 0 }}
                />
                <IconButton
                    aria-label={tr("Series actions")}
                    aria-haspopup="menu"
                    aria-expanded={actionsOpen ? 'true' : undefined}
                    aria-controls={actionsOpen ? 'series-actions-menu' : undefined}
                    onClick={(e) => setActionsAnchorEl(e.currentTarget)}
                    disabled={!series}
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
                    id="series-actions-menu"
                    anchorEl={actionsAnchorEl}
                    open={actionsOpen}
                    onClose={closeActionsMenu}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem
                        onClick={() => {
                            closeActionsMenu();
                            onEditSeriesTitleClick();
                        }}
                    >
                        <ListItemIcon>
                            <EditIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{tr("Rename series")}</ListItemText>
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            closeActionsMenu();
                            onDeleteSeriesClick();
                        }}
                    >
                        <ListItemIcon>
                            <DeleteIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{tr("Delete series")}</ListItemText>
                    </MenuItem>
                </Menu>
                <CalendarFiltersMenu
                    pastFilter={pastFilter}
                    onPastFilterChange={setPastFilter}
                    participantFilter={participantFilter}
                    onParticipantFilterChange={setParticipantFilter}
                    hasActiveFilters={
                        pastFilter !== "All" || participantFilter !== "All"
                    }
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                />
                <Button
                    variant="contained"
                    onClick={onAddEventClick}
                    aria-label={tr("Add event")}
                    sx={{
                        minWidth: 40,
                        width: 40,
                        height: 40,
                        padding: 0,
                        borderRadius: '8px',
                        fontSize: '1.4rem',
                        fontWeight: 700,
                        lineHeight: 1,
                        flexShrink: 0,
                    }}
                >
                    +
                </Button>
            </Stack>

            <Dialog open={renameOpen} onClose={closeRenameDialog} fullWidth maxWidth="sm">
                <DialogTitle>{tr("Edit series title")}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label={tr("Series title")}
                        fullWidth
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        disabled={renameSubmitting}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && renameDraft.trim() && !renameSubmitting) {
                                e.preventDefault();
                                void submitRenameSeries();
                            }
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={closeRenameDialog} disabled={renameSubmitting}>

                        {tr("Cancel")}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => void submitRenameSeries()}
                        disabled={!renameDraft.trim() || renameSubmitting}
                    >
                        {renameSubmitting ? tr("Saving…") : tr("Save")}
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={!!pendingDeleteEvent}
                title={tr("Delete event?")}
                body={
                    pendingDeleteEvent?.title
                        ? tr("Delete \"{0}\"? This cannot be undone.", [pendingDeleteEvent.title])
                        : tr("This cannot be undone.")
                }
                loading={deleteLoading}
                onCancel={cancelDeleteEvent}
                onConfirm={() => void confirmDeleteEvent()}
                confirmLabel={tr("Delete")}
            />

            <ConfirmDialog
                open={pendingDeleteSeries}
                title={tr("Delete series?")}
                body={
                    series?.seriesTitle
                        ? tr("Delete the entire series \"{0}\" and all its events?", [series.seriesTitle])
                        : tr("Delete this series and all its events?")
                }
                loading={deleteLoading}
                onCancel={cancelDeleteSeries}
                onConfirm={() => void confirmDeleteSeries()}
                confirmLabel={tr("Delete")}
            />

            {uiError && (
                <Alert severity={uiError.severity} sx={{ mb: 1 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            {loading && totalEventCount === 0 && <LoadingSpinner sx={{ py: 4 }} />}
            {!loading && totalEventCount === 0 && (
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("No events in this series yet.")}
                </Typography>
            )}
            {!loading && totalEventCount > 0 && pastFilteredCount === 0 && (
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("No events match the selected time filter.")}
                </Typography>
            )}
            {!loading && pastFilteredCount > 0 && events.length === 0 && (
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("No events match your search.")}
                </Typography>
            )}
            <Stack spacing={compact ? 0.5 : 1.5}>
                {events.map((ev) => (
                    <EventCard
                        key={ev.eventEntryId}
                        ev={ev}
                        now={now}
                        compact={compact}
                        onViewClick={onViewEvent}
                        onEditClick={(eventId) => onEditEvent(eventId)}
                        onDeleteClick={(eventId, eventTitle) =>
                            onDeleteEvent(eventId, eventTitle ?? ev.eventTitle)
                        }
                        onToggleMarkedForDeletion={onToggleMarkedForDeletion}
                        onTransferClick={(eventId) => handleTransferEvent(eventId)}
                        colorForUser={colorForUser}
                    />
                ))}
            </Stack>
        </Box>
    );
}
