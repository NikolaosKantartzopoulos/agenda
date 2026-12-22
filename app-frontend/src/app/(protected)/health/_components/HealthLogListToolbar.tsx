'use client';

import { useId, useState } from 'react';
import NextLink from 'next/link';
import { Box, Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { translate as tr } from '@/i18n/translate';
import { healthToolbarButtonSx, healthToolbarIconButtonSx } from '../_utils/healthToolbarSx';
import { healthActions, healthRoutesByTimeLabels, healthRunningRoutesByTimeLabels } from '../_utils/healthUiLabels';
import HealthDateRangeFilter from './HealthDateRangeFilter';

type Props = {
    title?: string;
    routeLinks: { href: string; label: string }[];
    onCopyJson?: () => void;
};

export default function HealthLogListToolbar({ title, routeLinks, onCopyJson }: Props) {
    const [actionsAnchor, setActionsAnchor] = useState<HTMLButtonElement | null>(null);
    const actionsButtonId = useId();
    const actionsMenuId = useId();

    return (
        <Stack spacing={0.75}>
            {title && (
                <Typography variant="body1" component="h1" sx={{ overflowWrap: 'anywhere' }}>
                    {title}
                </Typography>
            )}
            <HealthDateRangeFilter
                shared
                spreadOnDesktop
                suffix={
                    <Box
                        sx={{
                            display: { xs: 'grid', md: 'flex' },
                            gridTemplateColumns: 'repeat(2, minmax(0, 1fr)) auto',
                            width: { xs: '100%', md: 'auto' },
                            order: { xs: -1, md: 0 },
                            gap: 1,
                            alignItems: 'center',
                        }}
                    >
                        {routeLinks.map(({ href, label }) => (
                            <Button
                                key={href}
                                component={NextLink}
                                href={href}
                                size="small"
                                variant="outlined"
                                startIcon={<AccessTimeIcon />}
                                title={label}
                                sx={{
                                    ...healthToolbarButtonSx,
                                    minWidth: 0,
                                    px: { xs: 0.75, md: 1.25 },
                                    '& .MuiButton-startIcon': { ml: 0, mr: { xs: 0.5, md: 1 }, flexShrink: 0 },
                                }}
                            >
                                <Box
                                    component="span"
                                    sx={{
                                        display: 'inline-grid',
                                        minWidth: 0,
                                        '& > span': { gridArea: '1 / 1' },
                                        '& > [aria-hidden]': {
                                            display: { xs: 'none', md: 'block' },
                                            visibility: 'hidden',
                                        },
                                    }}
                                >
                                    <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {label}
                                    </Box>
                                    {/* Size each desktop link for the longer translated label, even on pages with one link. */}
                                    <span aria-hidden="true">{healthRoutesByTimeLabels.button}</span>
                                    <span aria-hidden="true">{healthRunningRoutesByTimeLabels.button}</span>
                                </Box>
                            </Button>
                        ))}
                        <IconButton
                            id={actionsButtonId}
                            aria-label={tr("Actions")}
                            aria-haspopup="menu"
                            aria-expanded={Boolean(actionsAnchor)}
                            aria-controls={actionsAnchor ? actionsMenuId : undefined}
                            onClick={(event) => setActionsAnchor(event.currentTarget)}
                            sx={{ ...healthToolbarIconButtonSx, gridColumn: 3 }}
                        >
                            <MoreVertIcon />
                        </IconButton>
                    </Box>
                }
            />
            <Menu
                anchorEl={actionsAnchor}
                open={Boolean(actionsAnchor)}
                onClose={() => setActionsAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    list: {
                        id: actionsMenuId,
                        'aria-labelledby': actionsButtonId,
                    },
                }}
            >
                <MenuItem
                    disabled={!onCopyJson}
                    onClick={() => {
                        setActionsAnchor(null);
                        onCopyJson?.();
                    }}
                >
                    <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primary={healthActions.copyRangeJson} />
                </MenuItem>
            </Menu>
        </Stack>
    );
}
