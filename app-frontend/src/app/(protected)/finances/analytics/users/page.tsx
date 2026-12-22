'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import useUsersAnalyticsPage from './_hooks/useUsersAnalyticsPage';
import UsersAnalyticsContent from './_components/UsersAnalyticsContent';

export default function UsersAnalyticsPage() {
    const vm = useUsersAnalyticsPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{
                p: 2
            }}><Alert severity="info">{tr("No active team selected.")}</Alert></Box>
        );
    }
    if (vm.loading) {
        return <LoadingSpinner centered sx={{ p: 4 }} />;
    }
    if (vm.error) {
        return (
            <Box sx={{
                p: 2
            }}><Alert severity="error">{vm.error}</Alert></Box>
        );
    }

    return <UsersAnalyticsContent {...vm} />;
}
