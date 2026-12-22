'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import useCreateBudgetEntryPage from '../_hooks/useCreateBudgetEntryPage';
import BudgetEntryCreateForm from '../_components/BudgetEntryCreateForm';

export default function CreateBudgetEntryPage() {
    const vm = useCreateBudgetEntryPage();

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </Box>
        );
    }

    if (vm.loadingContext) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <LoadingSpinner centered />
            </Box>
        );
    }

    if (vm.contextError) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <Alert severity="error">{vm.contextError}</Alert>
            </Box>
        );
    }

    return (
        <FinancesPageShell
            title={tr('New budget entry')}
            subtitle={tr(
                'Pick a subcategory and assignee — shared subcategories can have one entry per team member (or Common).',
            )}
            maxWidth={720}
        >
            <BudgetEntryCreateForm {...vm} />
        </FinancesPageShell>
    );
}
