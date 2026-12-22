'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { CSSProperties, ReactNode, useState } from 'react';
import { useRouter } from 'next/navigation';

// MUI
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';

// Icons
import ArrowBack from '@mui/icons-material/ArrowBack';
import RestartAlt from '@mui/icons-material/RestartAlt';
import Backspace from '@mui/icons-material/Backspace';
import Save from '@mui/icons-material/Save';
import AddCircleOutline from '@mui/icons-material/AddCircleOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import Dashboard from '@mui/icons-material/Dashboard';

type Mode = 'create' | 'update';

export interface FormActionsBarProps {
    mode?: Mode;
    isValid?: boolean;
    isDirty?: boolean;

    loading?: boolean;
    deleteLoading?: boolean;

    onBack?: () => void;
    onClear?: () => void;
    onReset?: () => void;
    onCreate?: () => void;
    onUpdate?: () => void;
    onDelete?: () => void;

    backFallbackHref?: string;
    backLabel?: ReactNode;
    clearLabel?: ReactNode;
    resetLabel?: ReactNode;
    createLabel?: ReactNode;
    updateLabel?: ReactNode;
    deleteLabel?: ReactNode;

    dashboardHref?: string | null;
    dashboardLabel?: ReactNode;
    onDashboard?: () => void;

    rightSlot?: ReactNode;
    style?: CSSProperties;

    confirmDelete?: boolean;
    deleteConfirmTitle?: ReactNode;
    deleteConfirmMessage?: ReactNode;
    deleteConfirmText?: ReactNode;
    deleteCancelText?: ReactNode;
}

const BUTTON_W = 148;

export default function FormActionsBar({
                                           mode = 'create',
                                           isValid = false,
                                           isDirty = false,
                                           loading = false,
                                           deleteLoading = false,

                                           onBack,
                                           onClear,
                                           onReset,
                                           onCreate,
                                           onUpdate,
                                           onDelete,

                                           backFallbackHref = '/',
                                           backLabel = tr("Back"),
                                           clearLabel = tr("Clear"),
                                           resetLabel = tr("Reset"),
                                           createLabel = tr("Create"),
                                           updateLabel = tr("Update"),
                                           deleteLabel = tr("Delete"),

                                           dashboardHref = null,
                                           dashboardLabel = tr("Dashboard"),
                                           onDashboard,

                                           rightSlot = null,
                                           style,

                                           confirmDelete = true,
                                           deleteConfirmTitle = tr("Delete item"),
                                           deleteConfirmMessage = tr("This action cannot be undone."),
                                           deleteConfirmText = tr("Delete"),
                                           deleteCancelText = tr("Cancel"),
                                       }: FormActionsBarProps) {
    const router = useRouter();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // mobile => icon-only

    const isUpdate = mode === 'update';
    const canSubmit = isValid && !loading;

    const [confirmOpen, setConfirmOpen] = useState(false);

    const handleBack = () => {
        if (onBack) return onBack();
        router.push(backFallbackHref);
    };

    const handleDashboard = () => {
        if (onDashboard) return onDashboard();
        if (dashboardHref) router.push(dashboardHref);
    };

    const handleDeleteClick = () => {
        if (!onDelete) return;
        if (confirmDelete) setConfirmOpen(true);
        else onDelete();
    };

    const handleConfirmDelete = () => {
        if (onDelete) onDelete();
        if (!deleteLoading) setConfirmOpen(false);
    };

    const handleCloseDialog = () => {
        if (!deleteLoading) setConfirmOpen(false);
    };

    const effectiveDeleteDisabled = loading || deleteLoading;

    // helpers for button sizing/label behavior
    const commonBtnSx = {
        minWidth: isMobile ? 44 : BUTTON_W,
        width: isMobile ? 44 : BUTTON_W,
        height: 40,
        justifyContent: 'center',
        px: isMobile ? 0 : 2,
        fontWeight: isMobile ? 600 : 700,
    } as const;

    const withTooltip = (title: React.ReactNode, child: React.ReactElement) =>
        isMobile ? <Tooltip title={title}>{child}</Tooltip> : child;

    return (
        <>
            {/* Sticky bottom bar */}
            <Paper
                elevation={3}
                square={false}
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    insetInline: 0,
                    zIndex: (t) => t.zIndex.appBar,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    py: 1,
                    px: { xs: 1, sm: 2 },
                    bgcolor: 'background.paper',
                    ...style,
                }}
            >
                <Box sx={{ maxWidth: 1200, mx: 'auto', width: '100%' }}>
                    {/* Row 1: Clear • Reset • Delete */}
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            alignItems: "center",
                            justifyContent: "center",
                            mb: 1,
                            flexWrap: 'wrap'
                        }}>
                        {withTooltip(
                            clearLabel || tr("Clear"),
                            <span>
                <Button
                    type="button"
                    onClick={onClear}
                    disabled={loading}
                    variant={isMobile ? 'outlined' : 'outlined'}
                    color="warning"
                    startIcon={!isMobile ? <Backspace fontSize="small" /> : undefined}
                    aria-label={tr("Clear")}
                    sx={commonBtnSx}
                >
                  {!isMobile ? clearLabel : <Backspace fontSize="small" />}
                </Button>
              </span>
                        )}

                        {isUpdate &&
                            withTooltip(
                                resetLabel || tr("Reset"),
                                <span>
                  <Button
                      type="button"
                      onClick={onReset}
                      disabled={loading || !isDirty}
                      variant="outlined"
                      color="info"
                      startIcon={!isMobile ? <RestartAlt fontSize="small" /> : undefined}
                      aria-label={tr("Reset")}
                      sx={commonBtnSx}
                  >
                    {!isMobile ? resetLabel : <RestartAlt fontSize="small" />}
                  </Button>
                </span>
                            )}

                        {isUpdate &&
                            onDelete &&
                            withTooltip(
                                deleteLabel || tr("Delete"),
                                <span>
                  <Button
                      type="button"
                      onClick={handleDeleteClick}
                      disabled={effectiveDeleteDisabled}
                      variant="outlined"
                      color="error"
                      startIcon={
                          !isMobile
                              ? deleteLoading
                                  ? ( <CircularProgress size={18} thickness={5} color="inherit" /> )
                                  : ( <DeleteOutlined fontSize="small" /> )
                              : undefined
                      }
                      aria-label={tr("Delete")}
                      sx={commonBtnSx}
                  >
                    {!isMobile ? (
                        deleteLabel
                    ) : deleteLoading ? (
                        <CircularProgress size={18} thickness={5} />
                    ) : (
                        <DeleteOutlined fontSize="small" />
                    )}
                  </Button>
                </span>
                            )}
                    </Stack>

                    {/* Row 2: Back • Dashboard • Update/Create */}
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            alignItems: "center",
                            justifyContent: "center",
                            flexWrap: 'wrap'
                        }}>
                        {withTooltip(
                            backLabel || tr("Back"),
                            <span>
                <Button
                    onClick={handleBack}
                    variant="outlined"
                    color="inherit"
                    startIcon={!isMobile ? <ArrowBack fontSize="small" /> : undefined}
                    aria-label={tr("Back")}
                    sx={commonBtnSx}
                >
                  {!isMobile ? backLabel : <ArrowBack fontSize="small" />}
                </Button>
              </span>
                        )}

                        {dashboardHref &&
                            withTooltip(
                                dashboardLabel || tr("Dashboard"),
                                <span>
                  <Button
                      onClick={handleDashboard}
                      disabled={loading}
                      variant="outlined"
                      color="primary"
                      startIcon={!isMobile ? <Dashboard fontSize="small" /> : undefined}
                      aria-label={tr("Dashboard")}
                      sx={commonBtnSx}
                  >
                    {!isMobile ? dashboardLabel : <Dashboard fontSize="small" />}
                  </Button>
                </span>
                            )}

                        {isUpdate
                            ? withTooltip(
                                updateLabel || tr("Update"),
                                <span>
                    <Button
                        type="button"
                        onClick={onUpdate}
                        disabled={!canSubmit}
                        variant="contained"
                        color="success"
                        startIcon={!isMobile && !loading ? <Save fontSize="small" /> : undefined}
                        aria-label={tr("Update")}
                        sx={commonBtnSx}
                    >
                      {!isMobile ? (
                          loading ? (
                              <CircularProgress size={18} thickness={5} color="inherit" />
                          ) : (
                              updateLabel
                          )
                      ) : loading ? (
                          <CircularProgress size={18} thickness={5} color="inherit" />
                      ) : (
                          <Save fontSize="small" />
                      )}
                    </Button>
                  </span>
                            )
                            : withTooltip(
                                createLabel || tr("Create"),
                                <span>
                    <Button
                        type="button"
                        onClick={onCreate}
                        disabled={!canSubmit}
                        variant="contained"
                        color="success"
                        startIcon={!isMobile && !loading ? <AddCircleOutline fontSize="small" /> : undefined}
                        aria-label={tr("Create")}
                        sx={commonBtnSx}
                    >
                      {!isMobile ? (
                          loading ? (
                              <CircularProgress size={18} thickness={5} color="inherit" />
                          ) : (
                              createLabel
                          )
                      ) : loading ? (
                          <CircularProgress size={18} thickness={5} color="inherit" />
                      ) : (
                          <AddCircleOutline fontSize="small" />
                      )}
                    </Button>
                  </span>
                            )}
                    </Stack>
                </Box>
            </Paper>
            {/* Delete confirmation dialog */}
            {isUpdate && onDelete && confirmDelete && (
                <Dialog open={confirmOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
                    <DialogTitle>{deleteConfirmTitle}</DialogTitle>
                    <DialogContent>
                        {typeof deleteConfirmMessage === 'string' ? (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                {deleteConfirmMessage}
                            </Typography>
                        ) : (
                            deleteConfirmMessage
                        )}
                    </DialogContent>
                    <DialogActions sx={{ p: 2 }}>
                        <Button onClick={handleCloseDialog} disabled={deleteLoading} color="inherit" variant="text">
                            {deleteCancelText}
                        </Button>
                        <Button
                            onClick={handleConfirmDelete}
                            disabled={deleteLoading}
                            color="error"
                            variant="contained"
                            startIcon={deleteLoading ? <CircularProgress size={18} thickness={5} color="inherit" /> : undefined}
                        >
                            {deleteConfirmText}
                        </Button>
                    </DialogActions>
                </Dialog>
            )}
        </>
    );
}
