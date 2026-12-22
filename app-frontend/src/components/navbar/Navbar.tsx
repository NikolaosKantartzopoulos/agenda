'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { AppBar, Toolbar, Stack, useMediaQuery, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import BarChartIcon from '@mui/icons-material/BarChart';
import EuroIcon from '@mui/icons-material/Euro';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import HistoryIcon from '@mui/icons-material/History';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import MultilineChartIcon from '@mui/icons-material/MultilineChart';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';

// Components & Data
import NavLink from './NavLink';
import { navbarLinkIcons, useNavbarPreferences } from './useNavbarPreferences';
import UserMenu from '@/components/navbar/UserMenu'; // Adjust this import path if needed
import { useOpenGlobalSearch } from '@/components/GlobalSearchPalette/GlobalSearchPalette';
import { useHealthTodayShortcut } from '@/components/navbar/useHealthTodayShortcut';
import { useHomeQuickActions } from '@/app/(protected)/home/_quick-add/_components/useHomeQuickActions';
import { monthlyReportQuickHref } from '@/app/(protected)/finances/reports/monthly-wizard/monthlyReportQuickHref';
import { useMeContext } from '@/contexts/me-context';

import { useDemoFinancesTour } from '@/contexts/demo-finances-tour-context';
import { useDemoHealthTour } from '@/contexts/demo-health-tour-context';
import { useDemoCalendarTour } from '@/contexts/demo-calendar-tour-context';

export default function NavBar() {
    const pathname = usePathname();
    const router = useRouter();
    const { activeTeamId } = useMeContext();
    const { visibility } = useNavbarPreferences();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { showFinancesNavGuide } = useDemoFinancesTour();
    const { showHealthNavGuide } = useDemoHealthTour();
    const { showCalendarNavGuide } = useDemoCalendarTour();
    const openGlobalSearch = useOpenGlobalSearch();

    const { note, event, recent, pay, dialogs: quickAddDialogs } = useHomeQuickActions();
    const eventAction = { ...event, icon: <EventAvailableOutlinedIcon fontSize="small" /> };
    const {
        openHealthToday,
        prepareHealthToday,
        actions: healthActions,
        dialog: healthDialog,
    } = useHealthTodayShortcut();

    return (
        <AppBar
            data-main-navbar
            position="sticky"
            color="default"
            elevation={1}
            sx={{ zIndex: (t) => t.zIndex.appBar }}
        >
            <Toolbar variant="dense" sx={{ px: { xs: 1, sm: 2 } }}>
                <Stack direction="row" spacing={0.5} sx={{
                    width: '100%',
                    minWidth: 0,
                    maxWidth: { sm: '100%', md: '960px' },
                    mx: 'auto',
                    alignItems: 'center',
                }}>
                    <Stack
                        direction="row"
                        spacing={{ xs: 0.5, md: 1 }}
                        sx={{
                            alignItems: 'center',
                            flex: 1,
                            minWidth: 0,
                            overflowX: 'auto',

                            // Hide scrollbar for a cleaner look
                            '&::-webkit-scrollbar': { display: 'none' },

                            msOverflowStyle: 'none',
                            scrollbarWidth: 'none',

                            // Prevent buttons from squishing when space runs out
                            '& > *': {
                                flexShrink: 0,
                            },
                        }}
                    >
                        <NavLink
                            label={tr("Home")}
                            href="/"
                            icon={<HomeOutlinedIcon />}
                            isMobile={isMobile}
                            currentPath={pathname}
                            exact
                            actions={[
                                { ...note, icon: <NoteAddOutlinedIcon fontSize="small" /> },
                                eventAction,
                                { ...recent, icon: <HistoryIcon fontSize="small" /> },
                                { ...pay, icon: <EuroIcon fontSize="small" /> },
                            ]}
                            onAltActivate={openGlobalSearch}
                            altHint={tr("hold or Shift+click to search")}
                        />
                        {visibility.finances && (
                            <NavLink
                                label={tr("Finances")}
                                href="/finances"
                                icon={<navbarLinkIcons.finances />}
                                isMobile={isMobile}
                                currentPath={pathname}
                                showGuide={showFinancesNavGuide}
                                actions={[
                                    {
                                        label: `${tr("Monthly report")} · ${tr("12m")}`,
                                        icon: <AutoFixHighIcon fontSize="small" />,
                                        onSelect: () => router.push(activeTeamId
                                            ? monthlyReportQuickHref(activeTeamId, 12)
                                            : '/finances/reports/monthly-wizard'),
                                    },
                                    {
                                        label: tr("Year vs month"),
                                        icon: <BarChartIcon fontSize="small" />,
                                        onSelect: () => router.push('/finances/year-vs-month'),
                                    },
                                    {
                                        label: tr("Yearly comparisons"),
                                        icon: <MultilineChartIcon fontSize="small" />,
                                        onSelect: () => router.push('/finances/analytics/yearly-comparisons'),
                                    },
                                    {
                                        label: tr("All transactions"),
                                        icon: <FolderOpenOutlinedIcon fontSize="small" />,
                                        onSelect: () => router.push('/finances/transactions/all/all'),
                                    },
                                ]}
                            />
                        )}
                        {visibility.shopping && (
                            <NavLink label={tr("Shopping")} href="/shopping" icon={<navbarLinkIcons.shopping />} isMobile={isMobile} currentPath={pathname} />
                        )}
                        {visibility.recipes && (
                            <NavLink label={tr("Recipes")} href="/recipes" icon={<navbarLinkIcons.recipes />} isMobile={isMobile} currentPath={pathname} />
                        )}
                        {visibility.health && (
                            <NavLink
                                label={tr("Health")}
                                href="/health"
                                icon={<navbarLinkIcons.health />}
                                isMobile={isMobile}
                                currentPath={pathname}
                                showGuide={showHealthNavGuide}
                                actions={healthActions}
                                onOpenActions={prepareHealthToday}
                                onAltActivate={openHealthToday}
                                onPrepareAltActivate={prepareHealthToday}
                                altHint={tr("hold or Shift+click for today")}
                            />
                        )}
                        {visibility.goals && (
                            <NavLink label={tr("Goals")} href="/targets" icon={<navbarLinkIcons.goals />} isMobile={isMobile} currentPath={pathname} />
                        )}
                        {visibility.notes && (
                            <NavLink
                                label={tr("Notes")}
                                href="/notes"
                                icon={<navbarLinkIcons.notes />}
                                isMobile={isMobile}
                                currentPath={pathname}
                                actions={[{
                                    ...note,
                                    label: tr("New note"),
                                    icon: <NoteAddOutlinedIcon fontSize="small" />,
                                }]}
                            />
                        )}
                        {visibility.calendar && (
                            <NavLink
                                label={tr("Calendar")}
                                href="/calendar"
                                icon={<navbarLinkIcons.calendar />}
                                isMobile={isMobile}
                                currentPath={pathname}
                                showGuide={showCalendarNavGuide}
                                actions={[{ ...eventAction, label: tr("Add event") }]}
                            />
                        )}
                    </Stack>
                    <Box sx={{ flexShrink: 0, display: 'flex' }}><UserMenu /></Box>
                </Stack>
            </Toolbar>
            {quickAddDialogs}
            {healthDialog}
        </AppBar>
    );
}
