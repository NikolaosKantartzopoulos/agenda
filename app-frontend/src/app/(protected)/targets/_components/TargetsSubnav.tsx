'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import QueryStatsOutlinedIcon from '@mui/icons-material/QueryStatsOutlined';

function isTargetsMainRoute(pathname: string): boolean {
    if (pathname === '/targets') return true;
    if (!pathname.startsWith('/targets/')) return false;
    return (
        !pathname.startsWith('/targets/completed') &&
        !pathname.startsWith('/targets/failed') &&
        !pathname.startsWith('/targets/reports') &&
        !pathname.startsWith('/targets/create')
    );
}

type NavItem = {
    label: string;
    href: string;
    icon: React.ReactNode;
    isActive: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
    {
        get label() { return tr("Goals"); },
        href: '/targets',
        icon: <FlagOutlinedIcon fontSize="small" />,
        isActive: isTargetsMainRoute,
    },
    {
        get label() { return tr("Completed"); },
        href: '/targets/completed',
        icon: <CheckCircleOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/targets/completed'),
    },
    {
        get label() { return tr("Failed"); },
        href: '/targets/failed',
        icon: <ErrorOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/targets/failed'),
    },
    {
        get label() { return tr("Report"); },
        href: '/targets/reports/last-month',
        icon: <QueryStatsOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/targets/reports'),
    },
];

export default function TargetsSubnav() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <Box
            sx={{
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                px: { xs: 1, sm: 2 },
                py: 1,
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{
                    flexWrap: 'wrap',
                    minWidth: 0,
                }}
            >
                {NAV_ITEMS.map((item) => {
                    const active = item.isActive(pathname);
                    return (
                        <Button
                            key={item.href}
                            size="small"
                            variant={active ? 'contained' : 'outlined'}
                            startIcon={item.icon}
                            onClick={() => router.push(item.href)}
                            sx={{ flex: { xs: '1 1 calc(50% - 8px)', sm: '0 1 auto' }, minWidth: 0 }}
                        >
                            {item.label}
                        </Button>
                    );
                })}
            </Stack>
        </Box>
    );
}
