'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import LeaderboardOutlinedIcon from '@mui/icons-material/LeaderboardOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import Link from 'next/link';
import { TREASURY_HEADER_CONTROL_SX } from '../../_utils/treasuryHeaderSx';
import type { TreasuryViewMode } from '../_utils/treasuryViewHelpers';

type Props = {
    mode: TreasuryViewMode;
    onModeChange: (mode: TreasuryViewMode) => void;
    onRecordSnapshot: () => void;
};

const viewHeaderControlSx = {
    ...TREASURY_HEADER_CONTROL_SX,
    height: { xs: 'auto', sm: TREASURY_HEADER_CONTROL_SX.height },
    minHeight: TREASURY_HEADER_CONTROL_SX.height,
    minWidth: 0,
    whiteSpace: { xs: 'normal', sm: 'nowrap' },
} as const;

const viewHeaderActionSx = {
    ...viewHeaderControlSx,
    px: { xs: 0.5, sm: '10px' },
    '& .MuiButton-startIcon': {
        flexShrink: 0,
        ml: 0,
        mr: 0.5,
    },
} as const;

export default function TreasuryViewHeader({ mode, onModeChange, onRecordSnapshot }: Props) {
    const modeToggle = (
        <ToggleButtonGroup
            size="small"
            exclusive
            value={mode}
            onChange={(_, value) => value && onModeChange(value)}
            sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                '& .MuiToggleButton-root': {
                    ...viewHeaderControlSx,
                    py: 0,
                    px: { xs: 0.5, sm: '7px' },
                },
                '& .MuiToggleButtonGroup-lastButton': {
                    ml: 0,
                    borderLeftWidth: 0,
                },
            }}
        >
            <ToggleButton value="DATES">
                <CalendarMonthOutlinedIcon fontSize="small" />
                {tr("&nbsp;By date")}
            </ToggleButton>
            <ToggleButton value="YEARLY_AVERAGES">{tr("Yearly avg")}</ToggleButton>
        </ToggleButtonGroup>
    );

    return (
        <Stack
            direction="row"
            sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap',
                minWidth: 0,
                maxWidth: '100%',
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: 'center',
                    minWidth: 0,
                    display: { xs: 'none', sm: 'flex' },
                }}
            >
                <LeaderboardOutlinedIcon color="primary" />
                <Typography component="h1" variant="body1" sx={{ fontWeight: 700 }}>

                    {tr("Treasury Overview")}
                </Typography>
            </Stack>
            <Stack
                direction="row"
                sx={{
                    display: { xs: 'grid', sm: 'flex' },
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    alignItems: { xs: 'stretch', sm: 'center' },
                    justifyContent: 'flex-end',
                    gap: { xs: 0.5, sm: 1 },
                    flexWrap: 'wrap',
                    minWidth: 0,
                    maxWidth: '100%',
                    ml: 'auto',
                    width: { xs: '100%', sm: 'auto' },
                }}
            >
                <Button
                    component={Link}
                    href="/finances/treasury/graphs"
                    size="small"
                    variant="outlined"
                    startIcon={<BarChartOutlinedIcon />}
                    sx={{ ...viewHeaderControlSx, display: { xs: 'none', sm: 'inline-flex' }, px: '10px' }}
                >
                    {tr("Graphs")}
                </Button>
                <Box sx={{ display: { xs: 'none', sm: 'block' }, flexShrink: 0 }}>
                    {modeToggle}
                </Box>
                <Button
                    component={Link}
                    href="/finances/treasury/accounts"
                    size="small"
                    variant="contained"
                    color="primary"
                    startIcon={<AccountBalanceWalletOutlinedIcon />}
                    sx={viewHeaderActionSx}
                >
                    {tr("Manage accounts")}
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    startIcon={<PaymentsOutlinedIcon />}
                    onClick={onRecordSnapshot}
                    sx={viewHeaderActionSx}
                >
                    {tr("Enter amounts")}
                </Button>
                <Box sx={{ display: { xs: 'block', sm: 'none' }, gridColumn: '1 / -1' }}>
                    {modeToggle}
                </Box>
            </Stack>
        </Stack>
    );
}
