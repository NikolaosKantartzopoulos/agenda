'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import { useCalendarPage } from './_hooks/useCalendarPage';
import CalendarPageContent from './_components/CalendarPageContent';

export default function CalendarPage() {
    const vm = useCalendarPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    return <CalendarPageContent {...vm} />;
}
