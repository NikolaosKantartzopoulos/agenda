'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import {Box, Card, CardActionArea, CardContent, Typography, useMediaQuery, useTheme} from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useHomeDashboardContext } from '@/app/(protected)/home/_context/home-dashboard-context';

const TOP_PICKS_LIMIT_MOBILE = 18;
const TOP_PICKS_LIMIT_DESKTOP = 21;

export default function QuickAddGrid({limit}: { limit?: number }) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const effectiveLimit = limit ?? (isDesktop ? TOP_PICKS_LIMIT_DESKTOP : TOP_PICKS_LIMIT_MOBILE);

    const { data, isLoading, error, categoryById, subcategoryById, entryById } = useHomeDashboardContext();
    const items = data?.topPicks ?? [];

    if (error) return <Typography color="error" variant="body2">{error.message}</Typography>;
    if (isLoading) return <LoadingSpinner sx={{ opacity: 0.8, py: 3, minHeight: 80 }} />;
    if (!items.length) return <Typography variant="body2" sx={{opacity: 0.8}}>{tr("No suggestions yet.")}</Typography>;

    return (
        <Box
            sx={{
                maxHeight: {
                    // xs: `min(58vh, calc(4 * (88px + 8px)))`,
                    // xs: `min(58vh, calc(2 * (98px + 8px)))`,
                    sm: 'none',
                },
                minHeight: 0,
                minWidth: 0,
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                overscrollBehavior: 'contain',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                '&::-webkit-scrollbar': { display: 'none' },
            }}
        >
            {/*<Box // old */}
            {/*    sx={{*/}
            {/*        display: 'grid',*/}
            {/*        gap: 1,*/}
            {/*        minWidth: 0,*/}
            {/*        gridTemplateColumns: {*/}
            {/*            xs: 'minmax(0, 1fr) minmax(0, 1fr)',*/}
            {/*            sm: 'repeat(3, minmax(0, 1fr))',*/}
            {/*        },*/}
            {/*        '& > *': { minWidth: 0 },*/}
            {/*    }}*/}
            {/*>*/}
                <Box
                    sx={{
                        display: 'grid',
                        gap: 1,
                        minWidth: 0,
                        gridTemplateColumns: {
                            xs: 'repeat(3, minmax(0, 1fr))', // Changed from 2 columns to 3
                            sm: 'repeat(3, minmax(0, 1fr))',
                        },
                        '& > *': { minWidth: 0 },
                    }}
                >
                {items.slice(0, effectiveLimit).map((it) => {
                    const cat = categoryById[it.categoryId];
                    const sub = subcategoryById[it.subcategoryId];
                    const ent = entryById[it.entryId];

                    const catName = cat?.categoryDisplayName ?? '—';
                    const subName = sub?.subcategoryDisplayName ?? '—';
                    const entryName = ent?.entryDisplayName ?? '—';

                    const catColor = cat?.effectiveHexColor ?? cat?.categoryHexColor ?? 'transparent';
                    const subColor = sub?.subcategoryEffectiveHexColor ?? sub?.subcategoryHexColor ?? 'transparent';
                    const entryColor = ent?.budgetEntryEffectiveHexColor ?? 'transparent';

                    const cardBg =
                        subColor && subColor !== 'transparent'
                            ? `color-mix(in srgb, ${subColor} 5%, transparent)`
                            : 'transparent';

                    const subBg =
                        subColor && subColor !== 'transparent'
                            ? `color-mix(in srgb, ${subColor} 3%, transparent)`
                            : 'action.hover';

                    const href =
                        `/finances/transactions/ongoing/create` +
                        `?catId=${encodeURIComponent(it.categoryId)}` +
                        `&subId=${encodeURIComponent(it.subcategoryId)}` +
                        `&entryId=${encodeURIComponent(it.entryId)}`;

                    return (
                        <Card
                            key={it.entryId}
                            variant="outlined"
                            sx={{
                                maxWidth: 345,
                                alignItems: 'space-around',
                                justifyContent: 'space-evenly',
                                borderRadius: 2,
                                overflow: 'hidden',
                                bgcolor: cardBg,
                                margin: '0 auto',
                                width: '100%',
                                borderColor: subColor && subColor !== 'transparent' ? subColor : 'divider',
                            }}
                        >
                            <Box sx={{display: 'grid', gridTemplateRows: '3px 3px 3px'}}>
                                <Box sx={{bgcolor: catColor}}/>
                                <Box sx={{bgcolor: subColor}}/>
                                <Box sx={{bgcolor: entryColor}}/>
                            </Box>

                            <CardActionArea component={Link} href={href}
                                            aria-label={tr("Add to {0} ({1}) in {2}", [subName, entryName, catName])}>
                                <CardContent sx={{p: 0.15, display: 'grid', gap: 0}}>
                                    <Box
                                        title={subName}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            textAlign: 'center',
                                            borderRadius: 1,
                                            bgcolor: subBg,
                                            borderColor: subColor && subColor !== 'transparent' ? subColor : 'divider',
                                        }}
                                    >
                                        <Typography
                                            variant="subtitle2"
                                            noWrap
                                            sx={{ fontWeight: 800, '--app-font-size-scale': 10.4 / 14 }}
                                        >
                                            {subName}
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: '1fr 1fr',
                                            justifyContent: 'space-evenly',
                                            alignItems: 'center',
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            data-small-text
                                            noWrap
                                            sx={{
                                                fontWeight: 200,
                                                '--app-font-size-scale': 8 / 12,
                                                margin: 'auto',
                                                color: 'text.secondary',
                                            }}
                                        >
                                            {catName}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            data-small-text
                                            noWrap
                                            sx={{
                                                fontWeight: 200,
                                                '--app-font-size-scale': 8 / 12,
                                                margin: 'auto',
                                                color: 'text.secondary',
                                            }}
                                        >
                                            {entryName}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    );
                })}
            </Box>
        </Box>
    );
}
