'use client';

import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    IconButton,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Divider,
    Tooltip, useColorScheme,
} from '@mui/material';
import AccountCircle from '@mui/icons-material/AccountCircle';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import Groups2Outlined from '@mui/icons-material/Groups2Outlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import UserAvatar from '@/components/user/UserAvatar';
import { useMeContext } from '@/contexts/me-context';
import { getUserColors } from '@/lib/user-colors';
import { useNavDragMenu, type NavAction } from './useNavDragMenu';


export default function UserMenu() {
    const router = useRouter();
    const { clear, userContextData } = useMeContext();
    const { primary, secondary } = getUserColors(userContextData);
    const u = userContextData?.currentUser;
    const { mode, colorScheme, setMode } = useColorScheme();
    const isDark = (colorScheme ?? mode) === 'dark';
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClose = () => setAnchorEl(null);

    const go = (href: string) => {
        handleClose();
        router.push(href);
    };

    const toggleTheme = () => {
        setMode(isDark ? 'light' : 'dark');
        handleClose();
    };

    const logout = async () => {
        handleClose();
        try {
            await fetch(`${API_BASE}/v1/auth/logout`, {
                method: 'POST',
                credentials: 'include',
            });
        } catch (e) {
            // non-fatal
            console.error(tr("Logout failed"), e);
        } finally {
            clear();
            router.replace('/auth/login');
        }
    };

    const accountMenuLabel = tr("Account menu");
    const actions: NavAction[] = [
        {
            label: tr("Profile"),
            icon: <PersonOutline fontSize="small" />,
            onSelect: () => go('/settings/users/me'),
        },
        {
            label: tr("Teams"),
            icon: <Groups2Outlined fontSize="small" />,
            onSelect: () => go('/settings/users/me/teams'),
        },
        {
            label: tr("Open project documentation"),
            icon: <MenuBookOutlined fontSize="small" />,
            onSelect: () => {
                handleClose();
                window.location.assign('/docs/index.html');
            },
        },
        {
            label: tr("Settings"),
            icon: <SettingsOutlined fontSize="small" />,
            onSelect: () => go('/settings'),
            dividerAfter: true,
        },
        {
            label: isDark ? tr("Light mode") : tr("Dark mode"),
            icon: isDark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />,
            onSelect: toggleTheme,
            dividerAfter: true,
        },
        {
            label: tr("Logout"),
            icon: <LogoutOutlined fontSize="small" />,
            onSelect: () => void logout(),
        },
    ];
    const dragMenu = useNavDragMenu(accountMenuLabel, actions);

    return (
        <>
            <Tooltip title={dragMenu.isOpen ? '' : accountMenuLabel} disableTouchListener disableInteractive>
                <Box
                    component="span"
                    sx={{
                        position: 'relative',
                        display: 'inline-flex',
                        overflow: 'visible',
                    }}
                >
                    <IconButton
                        size="small"
                        color="inherit"
                        onClick={(event) => {
                            if (!dragMenu.blockClick(event)) setAnchorEl(event.currentTarget);
                        }}
                        onPointerDown={dragMenu.onPointerDown}
                        onPointerMove={dragMenu.onPointerMove}
                        onPointerUp={dragMenu.onPointerUp}
                        onPointerCancel={dragMenu.onPointerCancel}
                        onLostPointerCapture={dragMenu.onPointerCancel}
                        onContextMenu={dragMenu.blockContextMenu}
                        aria-label={accountMenuLabel}
                        aria-controls={open ? 'user-menu' : dragMenu.props['aria-controls']}
                        aria-haspopup="menu"
                        aria-expanded={open || dragMenu.isOpen ? true : undefined}
                        draggable={false}
                        sx={{
                            p: 0,
                            touchAction: 'pan-x pinch-zoom',
                            userSelect: 'none',
                            WebkitTouchCallout: 'none',
                        }}
                    >
                        {u ? (
                            <UserAvatar
                                displayName={u.displayName}
                                username={u.username}
                                primaryColorHex={primary}
                                secondaryColorHex={secondary}
                                size={38}
                                square={false}
                            />
                        ) : (
                            <AccountCircle fontSize="large" />
                        )}
                    </IconButton>
                </Box>
            </Tooltip>

            <Menu
                id="user-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: -4, horizontal: 'right' }}
                slotProps={{ paper: { sx: { minWidth: 220 } } }}
            >
                {actions.flatMap((action) => {
                    const item = (
                        <MenuItem
                            key={action.label}
                            onClick={action.onSelect}
                            sx={action.badge ? { position: 'relative', overflow: 'visible' } : undefined}
                        >
                            <ListItemIcon aria-hidden="true">{action.icon}</ListItemIcon>
                            <ListItemText primary={action.label} />
                            {action.badge}
                        </MenuItem>
                    );

                    return action.dividerAfter ? [item, <Divider key={`${action.label}-divider`} />] : [item];
                })}
            </Menu>
            {dragMenu.element}
        </>
    );
}
