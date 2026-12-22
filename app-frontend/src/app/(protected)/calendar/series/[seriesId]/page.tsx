'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box } from '@mui/material';
import { useCalendarSeriesDetailPage } from './_hooks/useCalendarSeriesDetailPage';
import CalendarSeriesDetailContent from './_components/CalendarSeriesDetailContent';

type ParamsPromise = Promise<{
    seriesId: string;
}>;

type Props = {
    params: ParamsPromise;
};

export default function CalendarSeriesDetailPage({ params }: Props) {
    const { seriesId } = React.use(params);
    const vm = useCalendarSeriesDetailPage(seriesId);

    if (!vm.activeTeamId) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    return <CalendarSeriesDetailContent {...vm} />;
}
