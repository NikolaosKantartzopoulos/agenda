'use client';

import { Box } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useCategoryHistoryChart } from './_hooks/useCategoryHistoryChart';
import CategoryHistoryChartView from './_components/CategoryHistoryChartView';

export default function CategoryHistoryChartPage() {
    const vm = useCategoryHistoryChart();

    if (vm.loading) {
        return (
            <Box sx={{
                p: 2
            }}>
                <LoadingSpinner centered />
            </Box>
        );
    }

    return <CategoryHistoryChartView {...vm} />;
}
