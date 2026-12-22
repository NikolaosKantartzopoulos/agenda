'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';
import {
    FINANCES_NAV_LINK_ORDER,
    resolveDashboardNavLinks,
} from '../_data/dashboardSections';

const NAV_ITEMS = resolveDashboardNavLinks(tr("Budget"), FINANCES_NAV_LINK_ORDER.budget).map((link) => ({
    ...link,
    isActive: (pathname: string) => {
        if (link.href === '/finances/yearly-budget/create') {
            return pathname.startsWith('/finances/yearly-budget/create');
        }
        if (link.href === '/finances/yearly-budget/all') {
            return (
                pathname.startsWith('/finances/yearly-budget') &&
                !pathname.startsWith('/finances/yearly-budget/create')
            );
        }
        return pathname.startsWith(link.href);
    },
}));

export default function FinancesBudgetNav() {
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
                mb: 1,
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{
                    overflowX: 'auto',
                    '&::-webkit-scrollbar': { display: 'none' },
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
                            sx={{ flexShrink: 0, whiteSpace: 'nowrap', textTransform: 'none' }}
                        >
                            {item.label}
                        </Button>
                    );
                })}
            </Stack>
        </Box>
    );
}
