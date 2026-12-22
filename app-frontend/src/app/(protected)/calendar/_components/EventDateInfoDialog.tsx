'use client';

import { translate as tr } from '@/i18n/translate';
import type { MouseEvent } from 'react';
import { Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';
import { formatDateTime } from '@/lib/ui/formatDateTime';
import type { EventEntryDto } from '../_types/calendar-types';

type Props = {
    open: boolean;
    event: EventEntryDto | null;
    onClose: () => void;
};

function DateRow({ label, value }: { label: string; value: string }) {
    return (
        <Box sx={{ py: 0.75 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                {label}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {value}
            </Typography>
        </Box>
    );
}

export function EventDateInfoDialog({ open, event, onClose }: Props) {
    const handleClose = (closeEvent: { stopPropagation?: () => void }) => {
        // The dialog is a child of the clickable event card. A dismiss click
        // bubbles through the portal and would open the event page.
        closeEvent.stopPropagation?.();
        onClose();
    };

    const stopCardNavigation = (clickEvent: MouseEvent) => {
        clickEvent.stopPropagation();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="xs"
            slotProps={{
                paper: {
                    onClick: stopCardNavigation,
                },
            }}
            sx={{
                '& .MuiDialog-container': {
                    alignItems: 'flex-start',
                    pt: `calc(${NAVBAR_HEIGHT}px + 1rem)`,
                },
            }}
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, pb: 0.5 }}>
                <Box sx={{ flex: 1, minWidth: 0, pt: 0.25 }}>{event?.eventTitle || tr("Event dates")}</Box>
                <IconButton aria-label={tr("Close")} size="small" onClick={handleClose} sx={{ mt: -0.5 }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                {event ? (
                    <>
                        <DateRow
                            label={tr("Start")}
                            value={formatDateTime(event.eventDateTime, { showDayOfWeek: true })}
                        />
                        {event.endDateTime ? (
                            <DateRow
                                label={tr("End")}
                                value={formatDateTime(event.endDateTime, { showDayOfWeek: true })}
                            />
                        ) : null}
                        {event.notifyDateTime ? (
                            <DateRow
                                label={tr("Notification")}
                                value={formatDateTime(event.notifyDateTime, { showDayOfWeek: true })}
                            />
                        ) : null}
                        {event.markedForDeletion ? (
                            <Typography
                                variant="caption"
                                sx={{ color: 'warning.main', display: 'block', pt: 0.5, pb: 1 }}
                            >

                                {tr("Marked for auto-deletion after start")}
                            </Typography>
                        ) : (
                            <Box sx={{ pb: 1 }} />
                        )}
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
