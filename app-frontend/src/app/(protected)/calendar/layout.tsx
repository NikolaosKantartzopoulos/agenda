'use client';

import * as React from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { useMeContext } from '@/contexts/me-context';
import type { TeamId } from './_types/calendar-types';
import { getCalendarSeries } from './_api/calendar-client';
import { calendarKeys } from './_helpers/calendarKeys';
import { CalendarSeriesStrip } from './_components/CalendarSeriesStrip';
import { pageContainerSx } from '@/lib/pageLayout';
import { useVisibleBelowNavbarHeight } from './_hooks/useVisibleBelowNavbarHeight';

function extractSeriesIdFromPath(pathname: string): string | null {
    const parts = pathname.split('/').filter(Boolean);
    const idx = parts.indexOf('series');
    if (idx === -1) return null;
    return parts[idx + 1] ?? null;
}

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext() as any;

    const currentSeriesId = React.useMemo(
        () => extractSeriesIdFromPath(pathname),
        [pathname]
    );
    const isEventFillPage = /^\/calendar\/events\/[^/]+(?:\/edit)?\/?$/.test(pathname);
    const hideSeriesStrip =
        pathname === '/calendar/create' ||
        /^\/calendar\/events\/[^/]+\/edit\/?$/.test(pathname);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true });
    const fillHeightPx = useVisibleBelowNavbarHeight(isEventFillPage && isMobile);

    const enabled = !!isLoaded && !!isAuthenticated && !!activeTeamId;

    const { data: series = [], isLoading: loadingSeries } = useQuery({
        queryKey: calendarKeys.seriesStrip(activeTeamId || 'missing'),
        queryFn: ({ signal }) =>
            getCalendarSeries(activeTeamId as TeamId, { pastEntries: 'true', signal }),
        enabled: enabled && !hideSeriesStrip,
        staleTime: 5 * 60 * 1000,
    });

    return (
        <Box
            sx={{
                ...pageContainerSx,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                p: { xs: 1, md: 3 },
                maxWidth: '720px',
                ...(isEventFillPage
                    ? {
                          height:
                              fillHeightPx != null
                                  ? `${fillHeightPx}px`
                                  : { xs: `calc(100dvh - ${NAVBAR_HEIGHT}px)`, md: 'auto' },
                          overflow: { xs: 'hidden', md: 'visible' },
                      }
                    : {}),
            }}
        >
            {!hideSeriesStrip &&
                (loadingSeries ? (
                    <LoadingSpinner sx={{ py: 2, minHeight: 48 }} />
                ) : (
                    <CalendarSeriesStrip series={series} currentSeriesId={currentSeriesId} />
                ))}

            <Box
                sx={
                    isEventFillPage
                        ? {
                              flex: { xs: 1, md: 'none' },
                              minHeight: { xs: 0, md: 'auto' },
                              display: 'flex',
                              flexDirection: 'column',
                          }
                        : undefined
                }
            >
                {children}
            </Box>
        </Box>
    );
}
