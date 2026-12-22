'use client';

import * as React from 'react';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import type { SvgIconComponent } from '@mui/icons-material';
import { translate as tr } from '@/i18n/translate';

export type FinancesRowAction = {
    key: string;
    label: string;
    icon: SvgIconComponent;
    onClick: () => void;
    disabled?: boolean;
    destructive?: boolean;
};

export default function FinancesRowActionsMenu({
    label = tr('Actions'),
    actions,
}: {
    label?: string;
    actions: FinancesRowAction[];
}) {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    const id = React.useId();
    const open = Boolean(anchor);

    return (
        <>
            <Tooltip title={label}>
                <IconButton
                    id={`${id}-button`}
                    size="small"
                    aria-label={label}
                    aria-haspopup="menu"
                    aria-controls={open ? id : undefined}
                    aria-expanded={open ? 'true' : undefined}
                    onClick={(event) => {
                        event.stopPropagation();
                        setAnchor(event.currentTarget);
                    }}
                >
                    <SettingsOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Menu
                id={id}
                anchorEl={anchor}
                open={open}
                onClose={() => setAnchor(null)}
                onClick={(event) => event.stopPropagation()}
                slotProps={{
                    list: { 'aria-labelledby': `${id}-button` },
                    paper: {
                        sx: {
                            minWidth: 210,
                            maxWidth: 'calc(100vw - 32px)',
                            borderRadius: 2,
                            '& .MuiTypography-root': {
                                fontFamily: 'Arial, Helvetica, sans-serif',
                                fontSize: '0.875rem',
                                whiteSpace: 'normal',
                            },
                        },
                    },
                }}
            >
                {actions.map(({ key, label: actionLabel, icon: Icon, onClick, disabled, destructive }) => (
                    <MenuItem
                        key={key}
                        disabled={disabled}
                        sx={destructive ? { color: 'error.main' } : undefined}
                        onClick={() => {
                            setAnchor(null);
                            onClick();
                        }}
                    >
                        <ListItemIcon sx={destructive ? { color: 'error.main' } : undefined}>
                            <Icon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{actionLabel}</ListItemText>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
