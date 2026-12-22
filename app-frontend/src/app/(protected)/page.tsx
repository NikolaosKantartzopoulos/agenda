'use client';

import { Alert, Box, Button } from '@mui/material';
import Link from 'next/link';
import { translate as tr } from '@/i18n/translate';
import DemoHomeDashboardTourHint from '@/components/demo/DemoHomeDashboardTourHint';
import LoadingSpinner from '@/components/LoadingSpinner';
import HomeQuickAddGrid from "@/app/(protected)/home/_quick-add/_components/HomeQuickAddGrid";
import HomeMiniNavbar from "@/app/(protected)/home/_quick-add/_components/HomeMiniNavbar";
import HomeRecentOngoingTx from "@/app/(protected)/home/_quick-add/_components/HomeRecentOngoingTx";
import HomeTodayAgenda from "@/app/(protected)/home/_quick-add/_components/HomeTodayAgenda";
import { usePrefetchHomeData } from "@/app/(protected)/home/_quick-add/_hooks/usePrefetchHomeData";
import {HomeDashboardProvider, useHomeDashboardContext} from "@/app/(protected)/home/_context/home-dashboard-context";
import { useMeContext } from '@/contexts/me-context';

function HomePageContent() {
    const { isLoaded, activeTeamId } = useMeContext();
    const { isLoading } = useHomeDashboardContext();

    const awaitingDashboard = isLoaded && Boolean(activeTeamId);
    const isPageLoading = !isLoaded || (awaitingDashboard && isLoading);

    if (isPageLoading) {
        return <LoadingSpinner />;
    }

    return (
        <Box
            sx={{
                p: 2,
                pb: 'calc(80px + env(safe-area-inset-bottom, 0px))',
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr)',
                gap: 1,
                width: '100%',
                maxWidth: '1200px',
                minWidth: 0,
                margin: '0 auto',
                '& > *': { minWidth: 0 },
            }}>
            {!activeTeamId && (
                <Alert
                    severity="info"
                    action={(
                        <Button component={Link} href="/settings/users/me/teams" color="inherit">
                            {tr("Teams")}
                        </Button>
                    )}
                >
                    {tr("Create or select a team to start adding entries.")}
                </Alert>
            )}
            <HomeTodayAgenda />
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        md: 'minmax(0, 1fr) minmax(280px, 360px)',
                    },
                    gap: 1,
                    alignItems: 'stretch',
                    minWidth: 0,
                    '& > *': { minWidth: 0 },
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0,
                        minWidth: 0,
                        height: { md: '100%' },
                        gap: { xs: 2, md: 0 },
                    }}
                >
                    <HomeMiniNavbar />
                    <Box sx={{ mt: { xs: 0, md: 'auto' } }}>
                        <HomeQuickAddGrid />
                    </Box>
                </Box>
                <HomeRecentOngoingTx />
            </Box>
            <DemoHomeDashboardTourHint />
        </Box>
    );
}

export default function ProtectedHome() {
    usePrefetchHomeData();

    return (
        <HomeDashboardProvider topPicksLimit={21} latestLimit={5}>
            <HomePageContent />
        </HomeDashboardProvider>
    );
}
