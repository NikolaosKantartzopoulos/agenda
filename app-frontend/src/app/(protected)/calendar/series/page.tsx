'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import { useCalendarSeriesListPage } from './_hooks/useCalendarSeriesListPage';
import CalendarSeriesListContent from './_components/CalendarSeriesListContent';

export default function CalendarSeriesListPage() {
    const vm = useCalendarSeriesListPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    return <CalendarSeriesListContent {...vm} />;
}
