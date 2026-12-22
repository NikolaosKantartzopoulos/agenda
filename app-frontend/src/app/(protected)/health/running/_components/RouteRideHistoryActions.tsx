'use client';

import * as React from 'react';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import {
    Dialog,
    DialogTitle,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
} from '@mui/material';

import type { DailyLogDto } from '../../_types/health-types';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { healthErrorTextColor } from '../../_utils/healthColors';
import { healthActions, healthRunningRouteStatLabels } from '../../_utils/healthUiLabels';

type Props = {
    ride: DailyLogDto;
    duplicateDisabled: boolean;
    onDuplicateForToday: (ride: DailyLogDto) => void;
    onDeleteBike: (logDate: string) => void;
};

export default function RouteRideHistoryActions({
    ride,
    duplicateDisabled,
    onDuplicateForToday,
    onDeleteBike,
}: Props) {
    const [open, setOpen] = React.useState(false);
    const dialogId = `route-ride-actions-${ride.logDate}`;

    const close = () => setOpen(false);

    const run = (action: () => void) => {
        close();
        action();
    };

    return (
        <>
            <IconButton
                size="small"
                sx={{ p: 0.5 }}
                aria-label={healthRunningRouteStatLabels.rideActions}
                aria-haspopup="dialog"
                aria-controls={open ? dialogId : undefined}
                aria-expanded={open ? 'true' : undefined}
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(true);
                }}
            >
                <SettingsIcon fontSize="small" />
            </IconButton>
            <Dialog
                id={dialogId}
                open={open}
                onClose={close}
                onClick={(e) => e.stopPropagation()}
                aria-labelledby={`${dialogId}-title`}
                sx={{
                    '& .MuiDialog-container': {
                        alignItems: 'flex-start',
                        pt: '1rem',
                    },
                }}
                slotProps={{
                    paper: {
                        sx: {
                            m: 0,
                            minWidth: 'min(280px, calc(100vw - 32px))',
                        },
                    },
                }}
            >
                <DialogTitle id={`${dialogId}-title`} sx={{ py: 1.25, px: 2 }}>
                    {formatDisplayDate(ride.logDate)}
                </DialogTitle>
                <List dense disablePadding sx={{ pb: 1 }}>
                    <ListItemButton
                        disabled={duplicateDisabled}
                        onClick={() => run(() => onDuplicateForToday(ride))}
                    >
                        <ListItemIcon>
                            <ContentCopyIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={healthRunningRouteStatLabels.copyRideToToday} />
                    </ListItemButton>
                    <ListItemButton onClick={() => run(() => onDeleteBike(ride.logDate))}>
                        <ListItemIcon>
                            <DeleteOutlinedIcon fontSize="small" sx={{ color: healthErrorTextColor }} />
                        </ListItemIcon>
                        <ListItemText primary={healthActions.deleteRun} sx={{ color: healthErrorTextColor }} />
                    </ListItemButton>
                </List>
            </Dialog>
        </>
    );
}
