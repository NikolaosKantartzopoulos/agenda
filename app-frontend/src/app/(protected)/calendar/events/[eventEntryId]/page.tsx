'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import { useParams } from 'next/navigation';
import { useViewCalendarEventPage } from './_hooks/useViewCalendarEventPage';
import ViewEventContent from './_components/ViewEventContent';

export default function ViewCalendarEventPage() {
    const params = useParams();
    const eventEntryId = String(params.eventEntryId || '');
    const vm = useViewCalendarEventPage(eventEntryId);

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ width: '100%', maxWidth: 720, mx: 'auto' }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    if (!eventEntryId) {
        return (
            <Box sx={{ width: '100%', maxWidth: 720, mx: 'auto' }}>
                <Alert severity="error">{tr("Missing event id.")}</Alert>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 720,
                mx: 'auto',
                width: '100%',
                py: { xs: 0, md: 1 },
                flex: { xs: 1, md: 'none' },
                minHeight: { xs: 0, md: 'auto' },
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <ViewEventContent {...vm} />
        </Box>
    );
}
