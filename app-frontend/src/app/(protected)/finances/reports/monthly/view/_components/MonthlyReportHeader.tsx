'use client';

import { translate as tr } from '@/i18n/translate';
import DemoMonthlyReportTourFab from '@/components/demo/DemoMonthlyReportTourFab';
import * as React from 'react';
import { Box, IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CheckIcon from '@mui/icons-material/Check';
import QuickRangeBar from '@/app/(protected)/finances/reports/monthly-wizard/_components/QuickRangeBar';

type Props = {
    onQuick: (months: number) => void;
    activeMonths?: number;
    showExplainer: boolean;
    setShowExplainer: React.Dispatch<React.SetStateAction<boolean>>;
    showBuckets: boolean;
    setShowBuckets: React.Dispatch<React.SetStateAction<boolean>>;
    collapseBase: boolean;
    setCollapseBase: React.Dispatch<React.SetStateAction<boolean>>;
    hideDecimals: boolean;
    setHideDecimals: React.Dispatch<React.SetStateAction<boolean>>;
};

export function MonthlyReportHeader({
    onQuick,
    activeMonths,
    showExplainer,
    setShowExplainer,
    showBuckets,
    setShowBuckets,
    collapseBase,
    setCollapseBase,
    hideDecimals,
    setHideDecimals,
}: Props) {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    const menuId = React.useId();
    const closeMenu = () => setAnchor(null);

    return (
        <Box
            sx={{
                width: '100%',
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
                py: { xs: 1, sm: 1.25 },
                mb: { xs: 1.5, sm: 2 },
            }}
        >
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
                    <QuickRangeBar onQuick={onQuick} activeMonths={activeMonths} />
                    <DemoMonthlyReportTourFab />
                </Stack>
                <Tooltip title={tr('Actions')}>
                    <IconButton
                        size="small"
                        aria-label={tr('Actions')}
                        aria-haspopup="menu"
                        aria-controls={anchor ? menuId : undefined}
                        aria-expanded={anchor ? 'true' : undefined}
                        onClick={(event) => setAnchor(event.currentTarget)}
                    >
                        <SettingsOutlinedIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Stack>
            <Menu
                id={menuId}
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={closeMenu}
                slotProps={{ list: { 'aria-label': tr('Actions') } }}
            >
                <MenuItem selected={showExplainer} onClick={() => { closeMenu(); setShowExplainer((value) => !value); }}>
                    <span>{showExplainer ? tr('Hide info') : tr('How it works')}</span>
                    {showExplainer && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                </MenuItem>
                <MenuItem selected={showBuckets} onClick={() => { closeMenu(); setShowBuckets((value) => !value); }}>
                    <span>{showBuckets ? tr('Hide details') : tr('View details')}</span>
                    {showBuckets && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                </MenuItem>
                <MenuItem selected={collapseBase} onClick={() => { closeMenu(); setCollapseBase((value) => !value); }}>
                    <span>{tr('Collapse columns')}</span>
                    {collapseBase && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                </MenuItem>
                <MenuItem role="menuitemcheckbox" aria-checked={hideDecimals}
                    selected={hideDecimals} onClick={() => { closeMenu(); setHideDecimals((value) => !value); }}>
                    <span>{tr('Hide decimals')}</span>
                    {hideDecimals && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                </MenuItem>
            </Menu>
        </Box>
    );
}
