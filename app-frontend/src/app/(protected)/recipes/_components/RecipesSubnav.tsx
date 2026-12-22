'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';
import FlatwareOutlinedIcon from '@mui/icons-material/FlatwareOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';

type NavItem = {
    label: string;
    href: string;
    icon: React.ReactNode;
    isActive: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
    {
        get label() { return tr("Recipes"); },
        href: '/recipes',
        icon: <FlatwareOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/recipes'),
    },
    {
        get label() { return tr("Seasonal Produce"); },
        href: '/info/seasonal-produce',
        icon: <RestaurantMenuOutlinedIcon fontSize="small" />,
        isActive: (pathname) => pathname.startsWith('/info/seasonal-produce'),
    },
];

export default function RecipesSubnav() {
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
                    display: { xs: 'grid', sm: 'flex' },
                    gridAutoFlow: 'column',
                    gridAutoColumns: '1fr',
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
                            sx={(theme) => ({
                                flexShrink: 0,
                                whiteSpace: 'nowrap',
                                [theme.breakpoints.down('sm')]: {
                                    minWidth: 'min-content',
                                    px: 0.5,
                                    '& .MuiButton-startIcon': { ml: 0, mr: 0.5 },
                                },
                            })}
                        >
                            {item.label}
                        </Button>
                    );
                })}
            </Stack>
        </Box>
    );
}
