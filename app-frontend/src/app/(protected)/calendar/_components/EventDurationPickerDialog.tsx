'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';

export const EVENT_DURATION_OPTIONS_MINUTES = [15, 30, 60, 120, 180, 240, 360, 480] as const;

export type EventDurationMinutes = (typeof EVENT_DURATION_OPTIONS_MINUTES)[number];

function formatDurationLabel(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    return `${minutes / 60}h`;
}

type Props = {
    open: boolean;
    onClose: () => void;
    onSelect: (minutes: EventDurationMinutes) => void;
    disabled?: boolean;
};

export function EventDurationPickerDialog({ open, onClose, onSelect, disabled }: Props) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xs"
            sx={{
                '& .MuiDialog-container': {
                    alignItems: 'flex-start',
                    pt: `calc(${NAVBAR_HEIGHT}px + 1rem)`,
                },
            }}
        >
            <DialogTitle>{tr("Event duration")}</DialogTitle>
            <DialogContent>
                {disabled ? (
                    <Typography variant="body2" sx={{ color: 'text.secondary', pb: 1 }}>

                        {tr("Set the event start time first.")}
                    </Typography>
                ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary', pb: 1.5 }}>

                        {tr("End time will be start + duration.")}
                    </Typography>
                )}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 1,
                        pb: 1,
                    }}
                >
                    {EVENT_DURATION_OPTIONS_MINUTES.map((minutes) => (
                        <Button
                            key={minutes}
                            size="small"
                            variant="outlined"
                            disabled={disabled}
                            onClick={() => onSelect(minutes)}
                            sx={{ textTransform: 'none', minWidth: 0 }}
                        >
                            {formatDurationLabel(minutes)}
                        </Button>
                    ))}
                </Box>
            </DialogContent>
        </Dialog>
    );
}
