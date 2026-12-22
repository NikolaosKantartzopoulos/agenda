'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

const actionButtonSx = {
    textTransform: 'none',
    px: { xs: 1.5, md: 2.5 },
    height: 40,
    minHeight: 40,
    borderRadius: '8px',
    whiteSpace: 'nowrap',
    flexShrink: 0,
} as const;

const iconActionButtonSx = {
    minWidth: 40,
    width: 40,
    height: 40,
    p: 0,
    borderRadius: '8px',
    flexShrink: 0,
} as const;

type EventFormPageHeaderProps = {
    heading: React.ReactNode;
    submitLabel: string;
    submittingLabel: string;
    submitting: boolean;
    canSubmit: boolean;
    headerExtra?: React.ReactNode;
    /** Rendered in the action row, left of Back / Reset / primary. */
    actionsStart?: React.ReactNode;
    /** Rendered immediately left of the primary button. */
    beforePrimary?: React.ReactNode;
    primaryButtonType?: 'submit' | 'button';
    onPrimaryClick?: () => void;
    primaryIcon?: React.ReactNode;
    secondaryLabel?: string;
    onSecondaryClick?: () => void;
    secondaryIcon?: React.ReactNode;
    resetLabel?: string;
    onResetClick?: () => void;
    resetIcon?: React.ReactNode;
    resetDisabled?: boolean;
    deleteLabel?: string;
    onDeleteClick?: () => void;
    deleteIcon?: React.ReactNode;
    deleteDisabled?: boolean;
    sx?: SxProps<Theme>;
};

export function EventFormPageHeader({
    heading,
    submitLabel,
    submittingLabel,
    submitting,
    canSubmit,
    headerExtra,
    actionsStart,
    beforePrimary,
    primaryButtonType = 'submit',
    onPrimaryClick,
    primaryIcon,
    secondaryLabel,
    onSecondaryClick,
    secondaryIcon,
    resetLabel,
    onResetClick,
    resetIcon,
    resetDisabled,
    deleteLabel,
    onDeleteClick,
    deleteIcon,
    deleteDisabled,
    sx,
}: EventFormPageHeaderProps) {
    const showPrimaryIcon = Boolean(primaryIcon) && !submitting;

    return (
        <Stack
            direction="row"
            spacing={1}
            sx={[
                {
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    mb: 2,
                },
                ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
            ]}
        >
            <Box
                sx={{
                    minWidth: 0,
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flexWrap: 'wrap',
                }}
            >
                {typeof heading === 'string' ? (
                    <Typography component="h1" variant="body1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {heading}
                    </Typography>
                ) : (
                    heading
                )}
                {headerExtra}
            </Box>
            <Stack direction="row" spacing={1} sx={{ flexShrink: 0, alignItems: 'center' }}>
                {actionsStart}
                {secondaryIcon ? (
                    <Button
                        variant="outlined"
                        size="small"
                        type="button"
                        aria-label={secondaryLabel ?? tr("Back")}
                        onClick={onSecondaryClick}
                        sx={iconActionButtonSx}
                    >
                        {secondaryIcon}
                    </Button>
                ) : secondaryLabel ? (
                    <Button
                        variant="outlined"
                        size="small"
                        type="button"
                        onClick={onSecondaryClick}
                        sx={actionButtonSx}
                    >
                        {secondaryLabel}
                    </Button>
                ) : null}
                {resetIcon ? (
                    <Button
                        variant="outlined"
                        size="small"
                        type="button"
                        aria-label={resetLabel ?? tr("Reset")}
                        onClick={onResetClick}
                        disabled={resetDisabled}
                        sx={iconActionButtonSx}
                    >
                        {resetIcon}
                    </Button>
                ) : resetLabel ? (
                    <Button
                        variant="outlined"
                        size="small"
                        type="button"
                        onClick={onResetClick}
                        disabled={resetDisabled}
                        sx={actionButtonSx}
                    >
                        {resetLabel}
                    </Button>
                ) : null}
                {deleteIcon ? (
                    <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        type="button"
                        aria-label={deleteLabel ?? tr("Delete")}
                        onClick={onDeleteClick}
                        disabled={deleteDisabled}
                        sx={iconActionButtonSx}
                    >
                        {deleteIcon}
                    </Button>
                ) : deleteLabel ? (
                    <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        type="button"
                        onClick={onDeleteClick}
                        disabled={deleteDisabled}
                        sx={actionButtonSx}
                    >
                        {deleteLabel}
                    </Button>
                ) : null}
                {beforePrimary}
                <Button
                    variant="contained"
                    disableElevation
                    size="small"
                    type={primaryButtonType}
                    aria-label={submitLabel}
                    onClick={onPrimaryClick}
                    disabled={!canSubmit || submitting}
                    sx={[
                        primaryIcon ? iconActionButtonSx : actionButtonSx,
                        {
                            '&:not(.Mui-disabled)': {
                                bgcolor: 'success.main',
                                '&:hover': { bgcolor: 'success.dark' },
                            },
                        },
                    ]}
                >
                    {submitting && primaryIcon ? (
                        <CircularProgress size={18} color="inherit" />
                    ) : showPrimaryIcon ? (
                        primaryIcon
                    ) : submitting ? (
                        submittingLabel
                    ) : (
                        submitLabel
                    )}
                </Button>
            </Stack>
        </Stack>
    );
}
