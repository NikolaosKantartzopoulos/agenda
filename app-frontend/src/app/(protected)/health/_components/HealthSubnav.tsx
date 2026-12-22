'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AddIcon from '@mui/icons-material/Add';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import { healthSubnavLabels } from '../_utils/healthUiLabels';
import DemoGuideBadge, { NAVBAR_GUIDE_BADGE_SX } from '@/components/demo/DemoGuideBadge';
import { useDemoHealthTour } from '@/contexts/demo-health-tour-context';
import { HEALTH_GRAPHS_HREF } from '@/lib/demoHealthTour';

function isHealthLogsRoute(pathname: string): boolean {
    if (pathname === '/health') return true;
    if (!pathname.startsWith('/health/')) return false;
    return (
        !pathname.startsWith('/health/cycling') &&
        !pathname.startsWith('/health/running') &&
        !pathname.startsWith('/health/graphs') &&
        !pathname.startsWith('/health/meals') &&
        !pathname.startsWith('/health/settings') &&
        !pathname.startsWith('/health/create') &&
        !pathname.startsWith('/health/new')
    );
}

type NavItem = {
    label: string;
    href: string;
    icon: React.ReactNode;
    isActive: (pathname: string) => boolean;
};

const PRIMARY_NAV_ITEMS: NavItem[] = [
    {
        get label() { return healthSubnavLabels.logs; },
        href: '/health',
        icon: <ListAltOutlinedIcon fontSize="small" />,
        isActive: isHealthLogsRoute,
    },
    {
        get label() { return healthSubnavLabels.meals; },
        href: '/health/meals',
        icon: <RestaurantMenuOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/health/meals'),
    },
    {
        get label() { return healthSubnavLabels.cycling; },
        href: '/health/cycling',
        icon: <DirectionsBikeIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/health/cycling'),
    },
    {
        get label() { return healthSubnavLabels.running; },
        href: '/health/running',
        icon: <DirectionsRunOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/health/running'),
    },
    {
        get label() { return healthSubnavLabels.graphs; },
        href: '/health/graphs',
        icon: <BarChartOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/health/graphs'),
    },
    {
        get label() { return healthSubnavLabels.settings; },
        href: '/health/settings',
        icon: <SettingsOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/health/settings'),
    },
];

const NEW_ENTRY_ITEM: NavItem = {
    get label() { return healthSubnavLabels.newEntry; },
    href: '/health/new',
    icon: <AddIcon fontSize="small" />,
    isActive: (pathname) =>
        pathname.startsWith('/health/new') || pathname.startsWith('/health/create'),
};

function NavButton({
    item,
    active,
    onNavigate,
    showGuide = false,
}: {
    item: NavItem;
    active: boolean;
    onNavigate: (href: string) => void;
    showGuide?: boolean;
}) {
    return (
        <Button
            size="small"
            variant={active ? 'contained' : 'outlined'}
            startIcon={item.icon}
            aria-label={item.label}
            onClick={() => onNavigate(item.href)}
            sx={{
                flex: '0 0 auto',
                justifyContent: 'center',
                minWidth: { xs: 36, md: 'max-content' },
                px: { xs: 1, md: 1.25 },
                whiteSpace: 'nowrap',
                position: 'relative',
                overflow: 'visible',
                '& .MuiButton-startIcon': {
                    mr: { xs: 0, md: 0.75 },
                    ml: { xs: 0, md: -0.5 },
                },
            }}
        >
            <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                {item.label}
            </Box>
            {showGuide && <DemoGuideBadge inset sx={NAVBAR_GUIDE_BADGE_SX} />}
        </Button>
    );
}

export default function HealthSubnav() {
    const pathname = usePathname();
    const router = useRouter();
    const { showHealthGraphsNavGuide } = useDemoHealthTour();

    return (
        <Box
            sx={{
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                px: { xs: 1, sm: 2 },
                py: 1,
                overflow: 'visible',
            }}
        >
            <Stack
                direction="row"
                spacing={{ xs: 0.5, md: 1 }}
                useFlexGap
                sx={{
                    alignItems: 'center',
                    width: '100%',
                    minWidth: 0,
                    overflowX: 'auto',
                    py: 0.25,
                    scrollbarWidth: 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                }}
            >
                {PRIMARY_NAV_ITEMS.map((item) => (
                    <NavButton
                        key={item.href}
                        item={item}
                        active={item.isActive(pathname)}
                        onNavigate={router.push}
                        showGuide={showHealthGraphsNavGuide && item.href === HEALTH_GRAPHS_HREF}
                    />
                ))}
                <Box sx={{ flexGrow: 1 }} />
                <NavButton
                    item={NEW_ENTRY_ITEM}
                    active={NEW_ENTRY_ITEM.isActive(pathname)}
                    onNavigate={router.push}
                />
            </Stack>
        </Box>
    );
}
