'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Box,
    Button,
    Chip,
    Stack,
    } from '@mui/material';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import { EventEditorTextFields } from '@/app/(protected)/calendar/_components/EventEditorTextFields';
import { EventEndDateTimeField } from '@/app/(protected)/calendar/_components/EventEndDateTimeField';
import { TeamEmailNotice, TeamEmailSuppressedNote } from '@/app/(protected)/calendar/_components/TeamEmailNotice';
import { EventFormPageHeader } from '@/app/(protected)/calendar/_components/EventFormPageHeader';
import { submitFormOnCommandEnter } from '@/app/(protected)/calendar/_components/eventFormShortcuts';
import type { useCreateCalendarEventPage } from '../_hooks/useCreateCalendarEventPage';

type Vm = ReturnType<typeof useCreateCalendarEventPage>;

export default function CreateEventForm(vm: Vm) {
    const {
        uiError,
        clearError,
        titleFieldError,
        eventDateFieldError,
        titleRef,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        setMarkedForDeletion,
        emailTeam,
        onToggleEmailTeam,
        members,
        selectedUsernames,
        setSelectedUsernames,
        loading,
        isDirty,
        isValid,
        seriesIdFromQuery,
        folderTitle,
        onBack,
        onClear,
        toggleUser,
        onCreate,
        onTitleChange,
        onNoteChange,
        onLocationChange,
        onEventDateChange,
        onEndDateChange,
        onNotifyDateChange,
        onFormChange,
    } = vm;

    return (
        <>
            {uiError && !titleFieldError && !eventDateFieldError && (
                <Alert severity={uiError.severity} sx={{ mb: 2 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            <Box
                component="form"
                onChange={onFormChange}
                onKeyDown={(e) => submitFormOnCommandEnter(e, isValid && !loading)}
                onSubmit={(e) => {
                    e.preventDefault();
                    if (isValid && !loading) onCreate();
                }}
                sx={{ px: '2px' }}
            >
                <EventFormPageHeader
                    heading={tr("Create")}
                    submitLabel={tr("Create")}
                    submittingLabel={tr("Creating…")}
                    submitting={loading}
                    canSubmit={isValid}
                    sx={{ mb: 0 }}
                    beforePrimary={
                        <TeamEmailNotice
                            willEmail={emailTeam}
                            disabled={loading}
                            onToggle={onToggleEmailTeam}
                        />
                    }
                    headerExtra={
                        seriesIdFromQuery ? (
                            <Chip
                                size="small"
                                icon={<FolderOutlinedIcon />}
                                label={folderTitle ?? '…'}
                                variant="outlined"
                                sx={{
                                    height: 'auto',
                                    px: 0.75,
                                    py: 0.5,
                                    '& .MuiChip-label': { px: 1 },
                                    '& .MuiChip-icon': { ml: 0.75 },
                                }}
                            />
                        ) : undefined
                    }
                />

                <Stack spacing={1.5}>
                    <EventEditorTextFields
                        title={title}
                        onTitleChange={onTitleChange}
                        titleRef={titleRef}
                        titleError={titleFieldError}
                        note={note}
                        onNoteChange={onNoteChange}
                        location={location}
                        onLocationChange={onLocationChange}
                    />

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 1.5,
                            alignItems: 'stretch',
                        }}
                    >
                        <DateTimeField
                            label={tr("Event Date & Time")}
                            type="datetime-local"
                            value={eventDate}
                            onValueChange={onEventDateChange}
                            fullWidth
                            required
                            size="small"
                            error={!!eventDateFieldError}
                            helperText={eventDateFieldError}
                            sx={{
                                '& .MuiInputBase-input': { fontSize: '0.75rem' },
                            }}
                        />
                        <EventEndDateTimeField
                            eventDate={eventDate}
                            endDate={endDate}
                            onEndDateChange={onEndDateChange}
                            onFormChange={onFormChange}
                        />
                        <DateTimeField
                            label={tr("Notification Date & Time")}
                            type="datetime-local"
                            value={notifyDate}
                            onValueChange={onNotifyDateChange}
                            fullWidth
                            size="small"
                            sx={{
                                '& .MuiInputBase-input': { fontSize: '0.75rem' },
                            }}
                            max={eventDate || undefined}
                        />
                        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                            <Button
                                size="small"
                                variant={markedForDeletion ? 'contained' : 'outlined'}
                                color={markedForDeletion ? 'primary' : 'inherit'}
                                onClick={() => setMarkedForDeletion(!markedForDeletion)}
                                fullWidth
                                sx={{
                                    textTransform: 'none',
                                    whiteSpace: 'nowrap',
                                    flex: 1,
                                    color: markedForDeletion ? undefined : 'text.secondary',
                                    borderColor: markedForDeletion ? undefined : 'divider',
                                }}
                            >

                                {tr("Auto-delete after start")}
                            </Button>
                        </Box>
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
                        <Button
                            size="small"
                            variant={selectedUsernames.length === 0 ? 'contained' : 'outlined'}
                            sx={{ textTransform: 'none', flex: 1, minWidth: 0 }}
                            onClick={() => setSelectedUsernames([])}
                            startIcon={
                                <Box
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        bgcolor: '#999',
                                        borderRadius: '2px',
                                    }}
                                />
                            }
                        >

                            {tr("Common")}
                        </Button>
                        {members.map((m) => {
                            const selected = selectedUsernames.includes(m.username);
                            return (
                                <Button
                                    key={m.username}
                                    size="small"
                                    variant={selected ? 'contained' : 'outlined'}
                                    sx={{ textTransform: 'none', flex: 1, minWidth: 0 }}
                                    onClick={() => toggleUser(m.username)}
                                    startIcon={
                                        <Box
                                            sx={{
                                                width: 10,
                                                height: 10,
                                                bgcolor: m.primaryColorHex ?? 'transparent',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                borderRadius: '2px',
                                            }}
                                        />
                                    }
                                >
                                    {m.displayName ?? m.username}
                                </Button>
                            );
                        })}
                    </Stack>
                    {!emailTeam && <TeamEmailSuppressedNote />}
                </Stack>

                <Box
                    sx={{
                        mt: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                    }}
                >
                    <Stack direction="row" spacing={1}>
                        <Button variant="text" onClick={onBack} disabled={loading}>

                            {tr("Back")}
                        </Button>
                        <Button variant="outlined" onClick={onClear} disabled={loading || !isDirty}>

                            {tr("Clear")}
                        </Button>
                    </Stack>
                </Box>
            </Box>
        </>
    );
}
