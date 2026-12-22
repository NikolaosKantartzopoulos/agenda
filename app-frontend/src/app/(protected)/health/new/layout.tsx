'use client';

import { translate as tr } from '@/i18n/translate';
import type { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import NewEntryStepper from './_components/NewEntryStepper';
import { useWizardQuery, useWizardSteps } from './_utils/useWizardQuery';

export default function NewEntryLayout({ children }: { children: ReactNode }) {
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const query = useWizardQuery();
    const { steps, activeIndex } = useWizardSteps();

    if (!isLoaded && !userContextData) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId || !username) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Sign in with an active team to create entries.")}</Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <NewEntryStepper steps={steps} activeIndex={activeIndex} query={query} />
            {children}
        </Box>
    );
}
