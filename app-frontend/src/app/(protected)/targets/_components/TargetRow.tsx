'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';

import {
    Box,
    Button,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    alpha,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

import type { TargetDto, TargetId } from "../_types/targets-types"

type TargetRowProps = {
    target: TargetDto;
    completed: boolean;
    isBusy: boolean;
    hasContext: boolean;
    onToggle: (target: TargetDto) => void;
    onDelete: (id: TargetId) => void;
    onMarkFailed?: (target: TargetDto) => void;
    /** Archive rows: failed = delete only; completed = undo + delete */
    variant?: 'active' | 'failed' | 'completed';
    failedAtLabel?: string;
    completedAtLabel?: string;
};

export function TargetRow({
    target,
    completed,
    isBusy,
    hasContext,
    onToggle,
    onDelete,
    onMarkFailed,
    variant = 'active',
    failedAtLabel,
    completedAtLabel,
}: TargetRowProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [menuAnchor, setMenuAnchor] = React.useState<HTMLButtonElement | null>(null);
    const menuId = React.useId();
    const menuOpen = Boolean(menuAnchor);
    const closeMenu = () => setMenuAnchor(null);
    const actionsLabel = `${tr("Actions")} · ${target.description}`;
    const showToggle = variant !== 'failed';

    const toggleLabel =
        variant === 'completed'
            ? tr("Mark incomplete")
            : completed
              ? tr("It's Done!")
              : tr("Not Yet");
    const toggleTooltip =
        variant === 'completed'
            ? tr("Move back to active goals")
            : completed
              ? tr("Undo completion")
              : tr("Mark as completed");

    const todayButton = (
        <Tooltip title={toggleTooltip}>
            <span>
                <Button
                    fullWidth={isMobile}
                    size="small"
                    variant={completed ? 'contained' : 'outlined'}
                    color="primary"
                    startIcon={completed ? <CheckCircleIcon /> : <CloseIcon />}
                    disabled={isBusy || !hasContext}
                    onClick={() => onToggle(target)}
                    sx={{
                        borderRadius: 2,
                        fontWeight: 700,
                        minWidth: 0,
                        px: isMobile ? 1 : 2,
                        whiteSpace: 'nowrap',
                    }}
                >
                    {toggleLabel}
                </Button>
            </span>
        </Tooltip>
    );

    const failButton =
        variant === 'active' && target.period === 'LONG_TERM' && onMarkFailed ? (
            <Tooltip title={tr("Mark goal as failed")}>
                <span>
                    <Button
                        fullWidth={isMobile}
                        size="small"
                        variant="outlined"
                        color="warning"
                        startIcon={<FlagOutlinedIcon fontSize="small" />}
                        disabled={isBusy || !hasContext}
                        onClick={() => onMarkFailed(target)}
                        sx={{ borderRadius: 2, minWidth: 0, whiteSpace: 'nowrap' }}
                    >

                        {tr("Failed")}
                    </Button>
                </span>
            </Tooltip>
        ) : null;

    const isFailedRow = variant === 'failed';
    const isCompletedRow = variant === 'completed';
    const showAsComplete = completed || isCompletedRow;
    const rowStyles = {
        p: 2,
        borderRadius: 3,
        border: '1px solid',
        borderColor: isFailedRow
            ? alpha(theme.palette.warning.main, 0.45)
            : showAsComplete
              ? alpha(theme.palette.success.main, 0.4)
              : alpha(theme.palette.error.main, 0.2),
        bgcolor: isFailedRow
            ? alpha(theme.palette.warning.main, 0.06)
            : showAsComplete
              ? alpha(theme.palette.success.main, 0.05)
              : alpha(theme.palette.error.main, 0.03),
        transition: 'all 0.2s ease',
        '&:hover': {
            borderColor: isFailedRow
                ? theme.palette.warning.main
                : showAsComplete
                  ? theme.palette.success.main
                  : theme.palette.error.main,
            bgcolor: isFailedRow
                ? alpha(theme.palette.warning.main, 0.1)
                : showAsComplete
                  ? alpha(theme.palette.success.main, 0.08)
                  : alpha(theme.palette.error.main, 0.06),
        },
    };

    return (
        <Box component="article" sx={rowStyles}>
            <Stack spacing={1}>
                <Stack direction="row" spacing={{ xs: 1, sm: 2 }} sx={{
                    alignItems: "center"
                }}>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: isMobile ? 40 : 50,
                        height: isMobile ? 40 : 50,
                        borderRadius: 2,
                        bgcolor: 'background.paper',
                        boxShadow: 1,
                        flexShrink: 0
                    }}>
                        <Typography variant="body1">
                            {target.emoji || '🏆'}
                        </Typography>
                    </Box>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                            component="h2"
                            variant="body1"
                            sx={{
                                fontWeight: "600",
                                wordBreak: 'break-word',
                                lineHeight: 1.2,
                                opacity: showAsComplete && !isFailedRow ? 0.85 : 1,
                                transition: 'all 0.2s ease'
                            }}>
                            {target.description}
                        </Typography>
                        {failedAtLabel && (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    display: "block",
                                    mt: 0.5
                                }}>

                                {tr("Failed")} {failedAtLabel}
                            </Typography>
                        )}
                        {completedAtLabel && (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    display: "block",
                                    mt: 0.5
                                }}>

                                {tr("Completed")} {completedAtLabel}
                            </Typography>
                        )}
                    </Box>

                    {!isMobile && showToggle && (
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
                            {todayButton}
                            {failButton}
                        </Stack>
                    )}
                    <Tooltip title={tr("Actions")}>
                        <IconButton
                            id={`${menuId}-button`}
                            size="small"
                            aria-label={actionsLabel}
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                            aria-controls={menuOpen ? menuId : undefined}
                            onClick={(event) => setMenuAnchor(event.currentTarget)}
                            sx={{ flexShrink: 0, width: 40, height: 40 }}
                        >
                            <SettingsOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>

                {isMobile && showToggle && (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: failButton ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
                            gap: 1,
                            alignItems: 'center',
                        }}
                    >
                        {todayButton}
                        {failButton}
                    </Box>
                )}
            </Stack>
            <Menu
                anchorEl={menuAnchor}
                open={menuOpen}
                onClose={closeMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ list: { id: menuId, 'aria-labelledby': `${menuId}-button` } }}
            >
                {variant === 'active' && (
                    <MenuItem
                        component={Link}
                        href={`/targets/${encodeURIComponent(target.id)}`}
                        onClick={closeMenu}
                    >
                        <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Edit")}</ListItemText>
                    </MenuItem>
                )}
                <MenuItem
                    disabled={isBusy || !hasContext}
                    onClick={() => {
                        closeMenu();
                        onDelete(target.id);
                    }}
                    sx={{ color: 'error.main' }}
                >
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <DeleteOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr("Delete")}</ListItemText>
                </MenuItem>
            </Menu>
        </Box>
    );
}
