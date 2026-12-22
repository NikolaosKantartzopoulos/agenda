'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Box,
    Button,
    Divider,
    Stack,
    TextField,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { EventEditorTextFields } from '@/app/(protected)/calendar/_components/EventEditorTextFields';
import { EventEndDateTimeField } from '@/app/(protected)/calendar/_components/EventEndDateTimeField';
import { TeamEmailNotice, TeamEmailSuppressedNote } from '@/app/(protected)/calendar/_components/TeamEmailNotice';
import { EventFormPageHeader } from '@/app/(protected)/calendar/_components/EventFormPageHeader';
import { submitFormOnCommandEnter } from '@/app/(protected)/calendar/_components/eventFormShortcuts';
import {
    eventBorderlessInputProps,
    eventTitleFieldSx,
} from '@/app/(protected)/calendar/_components/eventEditorFieldSx';
import type { useEditCalendarEventPage } from '../_hooks/useEditCalendarEventPage';

type Vm = ReturnType<typeof useEditCalendarEventPage>;

export default function EditEventForm(vm: Vm) {
    const {
        uiError,
        clearError,
        loading,
        saving,
        deleteOpen,
        deleting,
        event,
        title,
        note,
        location,
        eventDate,
        endDate,
        notifyDate,
        markedForDeletion,
        onToggleMarkedForDeletion,
        emailTeam,
        scheduleChanged,
        onToggleEmailTeam,
        participants,
        setParticipants,
        members,
        isValid,
        onBack,
        onDeleteClick,
        cancelDelete,
        confirmDelete,
        onSave,
        onTitleChange,
        onNoteChange,
        onLocationChange,
        onEventDateChange,
        onEndDateChange,
        onNotifyDateChange,
        onFormChange,
    } = vm;

    return (
        <Box
            component="form"
            onChange={onFormChange}
            onKeyDown={(e) =>
                submitFormOnCommandEnter(e, isValid && !saving && !deleting && !deleteOpen)
            }
            onFocusCapture={(e) => {
                const target = e.target;
                if (!(target instanceof HTMLElement)) return;
                if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return;
                window.setTimeout(() => {
                    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }, 350);
            }}
            onSubmit={(e) => {
                e.preventDefault();
                if (isValid && !saving && !deleting && !deleteOpen) void onSave();
            }}
            sx={{
                px: '2px',
                display: 'flex',
                flexDirection: 'column',
                flex: { xs: 1, md: 'none' },
                minHeight: { xs: 0, md: 'auto' },
                height: { xs: '100%', md: 'auto' },
                pb: { xs: 'env(safe-area-inset-bottom)', md: 0 },
            }}
        >
            {uiError && (
                <Alert severity={uiError.severity} sx={{ mb: 1, flexShrink: 0 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            <button type="submit" style={{ display: 'none' }} aria-hidden />

            <EventFormPageHeader
                heading={tr("Edit")}
                submitLabel={tr("Save changes")}
                submittingLabel={tr("Saving…")}
                submitting={saving}
                canSubmit={isValid && !deleting}
                beforePrimary={
                    <TeamEmailNotice
                        willEmail={scheduleChanged && emailTeam}
                        disabled={saving}
                        onToggle={onToggleEmailTeam}
                    />
                }
                primaryIcon={<SaveIcon fontSize="small" />}
                secondaryLabel={tr("Back")}
                onSecondaryClick={onBack}
                secondaryIcon={<ArrowBackIcon fontSize="small" />}
                deleteLabel={tr("Delete")}
                onDeleteClick={onDeleteClick}
                deleteIcon={<DeleteIcon fontSize="small" />}
                deleteDisabled={loading || saving || deleting || !event}
                sx={{ mb: 0, flexShrink: 0 }}
            />

            <ConfirmDialog
                open={deleteOpen}
                title={tr("Delete event?")}
                body={
                    title.trim()
                        ? tr("Delete \"{0}\"? This cannot be undone.", [title.trim()])
                        : tr("This cannot be undone.")
                }
                loading={deleting}
                onCancel={cancelDelete}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />

            <EventEditorTextFields
                title={title}
                onTitleChange={onTitleChange}
                note={note}
                onNoteChange={onNoteChange}
                location={location}
                onLocationChange={onLocationChange}
                hideLocation
                stretchNote
            />

            <TextField
                placeholder={tr("Location")}
                variant="standard"
                value={location}
                onChange={(e) => onLocationChange(e.target.value)}
                fullWidth
                slotProps={{
                    input: eventBorderlessInputProps,
                }}
                sx={{ ...eventTitleFieldSx, flexShrink: 0 }}
            />

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 1.5,
                    alignItems: 'stretch',
                    flexShrink: 0,
                    py: 1,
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
                        onClick={() => void onToggleMarkedForDeletion()}
                        disabled={saving}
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

            {members.length > 0 && (
                <>
                    <Divider sx={{ flexShrink: 0 }} />
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ width: '100%', flexShrink: 0, pt: 1 }}
                    >
                        <Button
                            size="small"
                            variant={participants.length === 0 ? 'contained' : 'outlined'}
                            sx={{ textTransform: 'none', flex: 1, minWidth: 0 }}
                            onClick={() => setParticipants([])}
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
                            const selected = participants.includes(m.username);
                            return (
                                <Button
                                    key={m.username}
                                    size="small"
                                    variant={selected ? 'contained' : 'outlined'}
                                    sx={{ textTransform: 'none', flex: 1, minWidth: 0 }}
                                    onClick={() =>
                                        setParticipants((prev) =>
                                            prev.includes(m.username)
                                                ? prev.filter((u) => u !== m.username)
                                                : [...prev, m.username]
                                        )
                                    }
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
                </>
            )}
            {scheduleChanged && !emailTeam && <TeamEmailSuppressedNote />}
        </Box>
    );
}
