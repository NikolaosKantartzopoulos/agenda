'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import { useParams } from 'next/navigation';
import { useEditCalendarEventPage } from './_hooks/useEditCalendarEventPage';
import EditEventForm from './_components/EditEventForm';

export default function EditCalendarEventPage() {
    const params = useParams();
    const eventEntryId = String(params.eventEntryId || '');
    const vm = useEditCalendarEventPage(eventEntryId);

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
            {!vm.loading && !vm.event && (
                <Alert severity="info">

                    {tr("Event not found (it may have been deleted).")}
                </Alert>
            )}
            <EditEventForm {...vm} />
        </Box>
    );
}
