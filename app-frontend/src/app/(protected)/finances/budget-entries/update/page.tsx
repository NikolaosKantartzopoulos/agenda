'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import useUpdateBudgetEntryPage from '../_hooks/useUpdateBudgetEntryPage';
import BudgetEntryUpdateForm from '../_components/BudgetEntryUpdateForm';

export default function UpdateBudgetEntryPage() {
    const vm = useUpdateBudgetEntryPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </Box>
        );
    }

    if (vm.loadingBoot) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <LoadingSpinner centered />
            </Box>
        );
    }

    return (
        <FinancesPageShell title={tr('Edit budget entry')} maxWidth={720}>
            <BudgetEntryUpdateForm {...vm} />
        </FinancesPageShell>
    );
}
