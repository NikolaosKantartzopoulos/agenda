'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Box, Tab, Tabs, Typography, Link as MuiLink } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { translate as tr } from '@/i18n/translate';
import { useFinances } from '../_hooks/useFinances';
import { setupFontSx } from './FinancesSetupPage';

export default function FinancesSetupNav() {
    const pathname = usePathname();
    const categoryId = useSearchParams().get('categoryId');
    const { categories, subcategories, entries } = useFinances();
    const items = [
        { path: '/finances/categories', label: tr('Categories'), count: categories.length },
        { path: '/finances/subcategories', label: tr('Subcategories'), count: subcategories.length },
        { path: '/finances/budget-entries', label: tr('Budget entries'), count: entries.length },
    ];
    const active = items.findIndex((item) => pathname.startsWith(item.path));
    return (
        <Box
            component="nav"
            aria-label={tr('Budget setup')}
            sx={{ ...setupFontSx, maxWidth: 1180, mx: 'auto', px: { xs: 2, md: 3 }, pt: 2.5 }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <MuiLink
                    component={Link}
                    href="/finances"
                    underline="hover"
                    color="text.secondary"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontSize: '0.75rem' }}
                >
                    <ArrowBackIcon sx={{ fontSize: 14 }} />
                    {tr('Finances')}
                </MuiLink>
                <Typography component="span" sx={{ color: 'text.disabled' }}>
                    /
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{tr('Budget setup')}</Typography>
            </Box>
            <Tabs
                value={active < 0 ? false : active}
                variant="fullWidth"
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    minHeight: 48,
                    '& .MuiTab-root': {
                        minWidth: 0,
                        minHeight: 48,
                        px: { xs: 0.5, sm: 2 },
                        textTransform: 'none',
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        fontWeight: 600,
                    },
                }}
            >
                {items.map((item) => (
                    <Tab
                        key={item.path}
                        component={Link}
                        href={`${item.path}/all${categoryId && item.path !== '/finances/categories' ? `?categoryId=${encodeURIComponent(categoryId)}` : ''}`}
                        label={
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                {item.label}
                                <Box
                                    component="span"
                                    sx={{
                                        display: { xs: 'none', sm: 'inline' },
                                        fontSize: '0.7rem',
                                        bgcolor: 'action.selected',
                                        color: 'text.secondary',
                                        borderRadius: 1,
                                        px: 0.75,
                                        py: 0.25,
                                    }}
                                >
                                    {item.count}
                                </Box>
                            </Box>
                        }
                    />
                ))}
            </Tabs>
        </Box>
    );
}
