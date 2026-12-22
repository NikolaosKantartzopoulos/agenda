'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Button } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import HistoryIcon from '@mui/icons-material/History';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import EuroIcon from '@mui/icons-material/Euro';

import { useHomeQuickActions } from './useHomeQuickActions';

export default function HomeMiniNavbar() {
    const { note, event, recent, pay, dialogs } = useHomeQuickActions();

    const btnSx = (theme: Theme) => ({
        px: 0.75,
        minWidth: 0,
        minHeight: 36,
        lineHeight: 1.25,
        alignItems: 'center',
        [theme.breakpoints.down('sm')]: { p: 0 },
        '& > [data-action-label]': {
            textBox: 'trim-both cap alphabetic',
        },
        '& .MuiButton-startIcon': {
            display: 'inline-flex',
            alignItems: 'center',
            mr: { xs: 0.25, sm: 0.5 },
            ml: 0,
            '& > *:nth-of-type(1)': { fontSize: { xs: '0.75rem', sm: '1.1rem' } },
        },
    });

    return (
        <Box
            sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: 0.5,
                    width: '100%',
                    maxWidth: { xs: 500, md: 'none' },
                    mx: { xs: 'auto', md: 0 },
                }}
            >
                <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<AddCircleOutlinedIcon />}
                    onClick={note.onSelect}
                    sx={btnSx}
                >

                    <span data-action-label>{note.label}</span>
                </Button>

                <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<AddCircleOutlinedIcon />}
                    onClick={event.onSelect}
                    sx={btnSx}
                >

                    <span data-action-label>{event.label}</span>
                </Button>

                <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<HistoryIcon />}
                    onClick={recent.onSelect}
                    sx={btnSx}
                >

                    <Box component="span" data-action-label sx={{ display: { xs: 'none', sm: 'block' } }}>
                        {recent.label}
                    </Box>
                    <Box component="span" data-action-label sx={{ display: { xs: 'block', sm: 'none' } }}>
                        {tr("30 Days (short)")}
                    </Box>
                </Button>

                <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<EuroIcon />}
                    onClick={pay.onSelect}
                    sx={btnSx}
                >

                    <span data-action-label>{pay.label}</span>
                </Button>
            </Box>

            {dialogs}
        </Box>
    );
}
