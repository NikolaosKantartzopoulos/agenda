'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import DemoCalendarOptimizationTourHint from '@/components/demo/DemoCalendarOptimizationTourHint';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Divider,
    Stack,
    Typography,
} from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';

import type { EventEntryDto } from '../_types/calendar-types';
import { EventCard } from './EventCard';
import CalendarFiltersMenu from './CalendarFiltersMenu';
import PickSeriesFolderDialog from './PickSeriesFolderDialog';
import {
    eventLocalYearMonthKey,
    formatEventMonthHeading,
} from '../_helpers/calendarListHelpers';
import type { useCalendarPage } from '../_hooks/useCalendarPage';
import { useCalendarEventViewMode } from '../_hooks/useCalendarEventViewMode';

type Vm = ReturnType<typeof useCalendarPage>;

export default function CalendarPageContent(vm: Vm) {
    const translate = useT();
    const pageSearchRef = usePageSearchInputRef();

    const {
        uiError,
        clearError,
        includes,
        setIncludes,
        pastFilter,
        handlePastFilterChange,
        participantFilter,
        setParticipantFilter,
        sortMode,
        handleSortModeChange,
        isNotifyMode,
        colorForUser,
        loading,
        events,
        nowLocal,
        buckets,
        onCreateClick,
        folderPickerOpen,
        folders,
        foldersLoading,
        closeFolderPicker,
        onPickFolder,
        onViewClick,
        onEditClick,
        onDeleteClick,
        onToggleMarkedForDeletion,
        pendingDeleteEvent,
        cancelDeleteEvent,
        confirmDeleteEvent,
        deleteLoading,
        handleTransferEvent,
    } = vm;

    const [viewMode, setViewMode] = useCalendarEventViewMode();
    const compact = viewMode === 'compact';
    const listSpacing = compact ? 0.5 : 2;

    const renderEventsWithMonthDividers = (list: EventEntryDto[]) =>
        list.map((ev, i) => {
            const ym = eventLocalYearMonthKey(ev.eventDateTime);
            const prevYm =
                i > 0 ? eventLocalYearMonthKey(list[i - 1].eventDateTime) : null;
            const showMonthDivider =
                !!ym && (i === 0 || (!!prevYm && ym !== prevYm));

            return (
                <React.Fragment key={ev.eventEntryId}>
                    {showMonthDivider && (
                        <Divider
                            sx={{
                                mt: i === 0 ? 0 : 1,
                                mb: 1,
                            }}
                        >
                            <Typography
                                component="h2"
                                variant="body2"
                                sx={{
                                    color: "text.secondary",
                                    px: 1
                                }}>
                                {formatEventMonthHeading(ev.eventDateTime)}
                            </Typography>
                        </Divider>
                    )}
                    <EventCard
                        ev={ev}
                        now={nowLocal}
                        compact={compact}
                        onViewClick={onViewClick}
                        onEditClick={onEditClick}
                        onDeleteClick={onDeleteClick}
                        onToggleMarkedForDeletion={onToggleMarkedForDeletion}
                        colorForUser={colorForUser}
                        onTransferClick={(eventId) => handleTransferEvent(eventId)}
                    />
                </React.Fragment>
            );
        });

    const sectionTitleSx = { mb: 0.25, mt: 0 } as const;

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
                <CalendarFiltersMenu
                    pastFilter={pastFilter}
                    onPastFilterChange={handlePastFilterChange}
                    lockPastToFuture={isNotifyMode}
                    participantFilter={participantFilter}
                    onParticipantFilterChange={setParticipantFilter}
                    sortMode={sortMode}
                    onSortModeChange={handleSortModeChange}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    hasActiveFilters={
                        pastFilter !== 'future' ||
                        participantFilter !== "All" ||
                        sortMode !== 'event'
                    }
                />
                <Button
                    variant="contained"
                    onClick={onCreateClick}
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
                <DemoCalendarOptimizationTourHint />
            </Stack>
            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            {loading && events.length === 0 && <LoadingSpinner sx={{ py: 4 }} />}
            {!loading && events.length === 0 && (
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("No events found for this team.")}
                </Typography>
            )}
            {isNotifyMode && (
                <Stack spacing={listSpacing}>
                    {events.map((ev) => (
                        <EventCard
                            key={ev.eventEntryId}
                            ev={ev}
                            now={nowLocal}
                            compact={compact}
                            onViewClick={onViewClick}
                            onEditClick={onEditClick}
                            onDeleteClick={onDeleteClick}
                            onToggleMarkedForDeletion={onToggleMarkedForDeletion}
                            onTransferClick={(eventId) => handleTransferEvent(eventId)}
                            colorForUser={colorForUser}
                        />
                    ))}
                </Stack>
            )}
            <PickSeriesFolderDialog
                open={folderPickerOpen}
                loading={foldersLoading}
                folders={folders}
                onClose={closeFolderPicker}
                onPick={onPickFolder}
            />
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
            {!isNotifyMode && buckets && (
                <Stack spacing={0} sx={{ width: '100%' }}>
                    {(pastFilter === 'past' || pastFilter === "All") &&
                        buckets.pastEvents.length > 0 && (
                            <Box>
                                <Typography
                                    variant="body1"
                                    sx={[{
                                        fontWeight: 700
                                    }, ...(Array.isArray(sectionTitleSx) ? sectionTitleSx : [sectionTitleSx])]}>

                                    {tr("Past")}
                                </Typography>
                                <Stack spacing={listSpacing}>
                                    {renderEventsWithMonthDividers(buckets.pastEvents)}
                                </Stack>
                            </Box>
                        )}

                    {(pastFilter === 'future' || pastFilter === "All") &&
                        buckets.thisWeekEvents.length > 0 && (
                            <Box sx={{ mt: '1rem' }}>
                                <Typography
                                    variant="body1"
                                    sx={[{
                                        fontWeight: 700
                                    }, ...(Array.isArray(sectionTitleSx) ? sectionTitleSx : [sectionTitleSx])]}>

                                    {tr("This week")}
                                </Typography>
                                <Stack spacing={listSpacing}>
                                    {renderEventsWithMonthDividers(buckets.thisWeekEvents)}
                                </Stack>
                            </Box>
                        )}

                    {(pastFilter === 'future' || pastFilter === "All") &&
                        buckets.thisMonthEvents.length > 0 && (
                            <Box sx={{ mt: '1rem', mb: 0 }}>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        fontWeight: 700,
                                        mb: 0.25,
                                        mt: 0,
                                    }}>

                                    {tr("This month")}
                                </Typography>
                                <Stack spacing={listSpacing}>
                                    {renderEventsWithMonthDividers(buckets.thisMonthEvents)}
                                </Stack>
                            </Box>
                        )}

                    {(pastFilter === 'future' || pastFilter === "All") &&
                        buckets.sortedYears.map((year) => {
                            const showYearHeader = year !== nowLocal.getFullYear();

                            return (
                                <Box key={year}>
                                    {showYearHeader && (
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                fontWeight: 700,
                                                mb: 0.25,
                                                mt: '1rem',
                                            }}>
                                            {year}
                                        </Typography>
                                    )}
                                    <Stack spacing={listSpacing}>
                                        {renderEventsWithMonthDividers(
                                            buckets.yearBuckets.get(year)!
                                        )}
                                    </Stack>
                                </Box>
                            );
                        })}
                </Stack>
            )}
        </Box>
    );
}
