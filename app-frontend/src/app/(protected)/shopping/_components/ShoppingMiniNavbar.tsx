'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Button, Stack } from '@mui/material';

import StorefrontIcon from '@mui/icons-material/Storefront';
import ListAltIcon from '@mui/icons-material/ListAlt';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';

function isActive(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(href + '/');
}

export default function ShoppingMiniNavbar() {
    const pathname = usePathname();

    return (
        <Box sx={{ width: '100%' }}>
            <Stack
                direction="row"
                spacing={0.75}
                sx={{
                    width: '100%',
                    alignItems: 'stretch',
                }}
            >
                {/* Board — icon only, fixed width */}
                <Button
                    component={Link}
                    href="/shopping"
                    variant={
                        isActive(pathname, '/shopping') && pathname === '/shopping'
                            ? 'contained'
                            : 'outlined'
                    }
                    size="small"
                    sx={{
                        minWidth: 40,
                        px: 1,
                    }}
                    aria-label={tr("Shopping board")}
                >
                    <StorefrontIcon fontSize="small" />
                </Button>

                {/* Browse */}
                <Button
                    component={Link}
                    href="/shopping/browse"
                    variant={isActive(pathname, '/shopping/browse') ? 'contained' : 'outlined'}
                    startIcon={<ListAltIcon />}
                    size="small"
                    sx={{
                        flex: 1,
                        textTransform: 'none',
                    }}
                >

                    {tr("Browse")}
                </Button>

                {/* Create */}
                <Button
                    component={Link}
                    href="/shopping/create"
                    variant={isActive(pathname, '/shopping/create') ? 'contained' : 'outlined'}
                    startIcon={<PlaylistAddIcon />}
                    size="small"
                    sx={{
                        flex: 1,
                        textTransform: 'none',
                    }}
                >

                    {tr("Create")}
                </Button>
            </Stack>
        </Box>
    );
}
