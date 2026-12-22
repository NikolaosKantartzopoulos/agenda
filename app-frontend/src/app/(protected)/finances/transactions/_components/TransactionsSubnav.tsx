'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';
import {
    FINANCES_NAV_LINK_ORDER,
    resolveDashboardNavLinks,
    type FinancesDashboardLink,
} from '../../_data/dashboardSections';

type NavItem = FinancesDashboardLink & {
    isActive: (pathname: string) => boolean;
};

function labelForTransactionKind(href: string): string {
    if (href.includes('/transactions/all/')) return tr("All");
    if (href.includes('/ongoing/')) return tr("Ongoing");
    if (href.includes('/per-year/')) return tr("Per year");
    if (href.includes('/one-off/')) return tr("One-off");
    return href;
}

function isCreateRoute(pathname: string): boolean {
    return pathname.startsWith('/finances/transactions/') && pathname.includes('/create');
}

function listNavItems(): NavItem[] {
    return resolveDashboardNavLinks(tr("Transactions"), FINANCES_NAV_LINK_ORDER.transactions).map(
        (link) => ({
            ...link,
            isActive: (pathname: string) => {
                const base = link.href.replace('/all', '');
                return pathname.startsWith(base) && !pathname.includes('/create');
            },
        }),
    );
}

function createNavItems(): NavItem[] {
    return resolveDashboardNavLinks(tr("Transactions"), FINANCES_NAV_LINK_ORDER.transactionsCreate).map(
        (link) => ({
            ...link,
            isActive: (pathname: string) => pathname.startsWith(link.href),
        }),
    );
}

export default function TransactionsSubnav() {
    const pathname = usePathname();
    const router = useRouter();
    const navItems = isCreateRoute(pathname) ? createNavItems() : listNavItems();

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
                sx={{
                    width: '100%',
                }}
            >
                {navItems.map((item) => {
                    const active = item.isActive(pathname);
                    return (
                        <Button
                            key={item.href}
                            size="small"
                            variant={active ? 'contained' : 'outlined'}
                            startIcon={item.icon}
                            onClick={() => router.push(item.href)}
                            sx={{
                                flex: '1 1 0',
                                minWidth: 0,
                                whiteSpace: 'nowrap',
                                textTransform: 'none',
                                '& .MuiButton-startIcon': {
                                    mr: { xs: 0.5, sm: 1 },
                                },
                            }}
                        >
                            {labelForTransactionKind(item.href)}
                        </Button>
                    );
                })}
            </Stack>
        </Box>
    );
}
