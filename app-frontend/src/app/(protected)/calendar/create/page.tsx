'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import { useCreateCalendarEventPage } from './_hooks/useCreateCalendarEventPage';
import CreateEventForm from './_components/CreateEventForm';

export default function CreateCalendarEventPage() {
    const vm = useCreateCalendarEventPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ width: '100%', maxWidth: 720, mx: 'auto' }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 720, mx: 'auto', width: '100%', py: { xs: 0, md: 1 } }}>
            <CreateEventForm {...vm} />
        </Box>
    );
}
