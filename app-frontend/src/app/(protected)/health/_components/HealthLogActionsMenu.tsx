'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Dialog,
    DialogTitle,
    Divider,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import EditIcon from '@mui/icons-material/Edit';
import MonitorWeightOutlinedIcon from '@mui/icons-material/MonitorWeightOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import SettingsIcon from '@mui/icons-material/Settings';

import type { DailyLogDto } from '../_types/health-types';
import { copyHealthLogJson } from '../_utils/healthJsonClipboard';
import { formatDisplayDate } from '../_utils/dateHelpers';
import { healthErrorTextColor } from '../_utils/healthColors';
import { healthActions } from '../_utils/healthUiLabels';

type Props = {
    log: DailyLogDto;
    onEdit: (logDate: string) => void;
    onDelete: (logDate: string) => void;
    onAddMeals: (logDate: string) => void;
    onEmptyMeals: (logDate: string) => void;
    onSetWeight: (log: DailyLogDto) => void;
    onAddBike: (logDate: string) => void;
    onUpdateBike: (logDate: string) => void;
    onDeleteBike: (logDate: string) => void;
    onAddRun: (logDate: string) => void;
    onUpdateRun: (logDate: string) => void;
    onDeleteRun: (logDate: string) => void;
};

export default function HealthLogActionsMenu({
    log,
    onEdit,
    onDelete,
    onAddMeals,
    onEmptyMeals,
    onSetWeight,
    onAddBike,
    onUpdateBike,
    onDeleteBike,
    onAddRun,
    onUpdateRun,
    onDeleteRun,
}: Props) {
    const [open, setOpen] = React.useState(false);
    const dialogId = `health-log-actions-${log.logDate}`;
    const hasBike = log.cycling != null;
    const hasRun = log.running != null;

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
                aria-label={tr("Log actions")}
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
                    {formatDisplayDate(log.logDate)}
                </DialogTitle>
                <List dense disablePadding sx={{ pb: 1 }}>
                    <ListItemButton onClick={() => run(() => onAddMeals(log.logDate))}>
                        <ListItemIcon>
                            <RestaurantMenuOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={healthActions.addMeals} />
                    </ListItemButton>
                    <ListItemButton onClick={() => run(() => onEmptyMeals(log.logDate))}>
                        <ListItemIcon>
                            <RestaurantMenuOutlinedIcon fontSize="small" sx={{ color: healthErrorTextColor }} />
                        </ListItemIcon>
                        <ListItemText primary={healthActions.emptyMeals} sx={{ color: healthErrorTextColor }} />
                    </ListItemButton>
                    <Divider sx={{ my: 0.5 }} />
                    <ListItemButton onClick={() => run(() => onSetWeight(log))}>
                        <ListItemIcon>
                            <MonitorWeightOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={healthActions.setWeight} />
                    </ListItemButton>
                    <Divider sx={{ my: 0.5 }} />
                    {hasBike ? (
                        <ListItemButton onClick={() => run(() => onUpdateBike(log.logDate))}>
                            <ListItemIcon>
                                <DirectionsBikeOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.updateBike} />
                        </ListItemButton>
                    ) : (
                        <ListItemButton onClick={() => run(() => onAddBike(log.logDate))}>
                            <ListItemIcon>
                                <DirectionsBikeOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.addBike} />
                        </ListItemButton>
                    )}
                    {hasBike ? (
                        <ListItemButton onClick={() => run(() => onDeleteBike(log.logDate))}>
                            <ListItemIcon>
                                <DeleteOutlinedIcon fontSize="small" sx={{ color: healthErrorTextColor }} />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.deleteBike} sx={{ color: healthErrorTextColor }} />
                        </ListItemButton>
                    ) : null}
                    <Divider sx={{ my: 0.5 }} />
                    {hasRun ? (
                        <ListItemButton onClick={() => run(() => onUpdateRun(log.logDate))}>
                            <ListItemIcon>
                                <DirectionsRunOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.updateRun} />
                        </ListItemButton>
                    ) : (
                        <ListItemButton onClick={() => run(() => onAddRun(log.logDate))}>
                            <ListItemIcon>
                                <DirectionsRunOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.addRun} />
                        </ListItemButton>
                    )}
                    {hasRun ? (
                        <ListItemButton onClick={() => run(() => onDeleteRun(log.logDate))}>
                            <ListItemIcon>
                                <DeleteOutlinedIcon fontSize="small" sx={{ color: healthErrorTextColor }} />
                            </ListItemIcon>
                            <ListItemText primary={healthActions.deleteRun} sx={{ color: healthErrorTextColor }} />
                        </ListItemButton>
                    ) : null}
                    <Divider sx={{ my: 0.5 }} />
                    <ListItemButton onClick={() => run(() => onEdit(log.logDate))}>
                        <ListItemIcon>
                            <EditIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={tr("Edit")} />
                    </ListItemButton>
                    <ListItemButton onClick={() => run(() => void copyHealthLogJson(log))}>
                        <ListItemIcon>
                            <ContentCopyIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={tr("Copy JSON")} />
                    </ListItemButton>
                    <ListItemButton onClick={() => run(() => onDelete(log.logDate))}>
                        <ListItemIcon>
                            <DeleteIcon fontSize="small" sx={{ color: healthErrorTextColor }} />
                        </ListItemIcon>
                        <ListItemText primary={tr("Delete")} sx={{ color: healthErrorTextColor }} />
                    </ListItemButton>
                </List>
            </Dialog>
        </>
    );
}
