'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import { useRouter } from 'next/navigation';

import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import type { EventEntrySeriesDto } from '../_types/calendar-types';

const stripScrollSx = {
    overflowX: 'auto' as const,
    '&::-webkit-scrollbar': { display: 'none' },
    msOverflowStyle: 'none' as const,
    scrollbarWidth: 'none' as const,
};

type Props = {
    series: EventEntrySeriesDto[];
    currentSeriesId?: string | null;
    onHomeClick?: () => void;
};

export function CalendarSeriesStrip({
    series,
    currentSeriesId,
    onHomeClick,
}: Props) {
    const router = useRouter();
    const { userStyleForMatchingLabel } = useTeamUserColors();

    const goHome = () => {
        if (onHomeClick) {
            onHomeClick();
        } else {
            router.push('/calendar');
        }
    };

    const openSeries = (seriesId: string) => {
        router.push(`/calendar/series/${encodeURIComponent(seriesId)}`);
    };

    const seriesListButton = (
        <Button
            variant="outlined"
            size="small"
            sx={{ height: 32, flexShrink: 0 }}
            onClick={() => router.push('/calendar/series')}
        >

            {tr("Series")}
        </Button>
    );

    if (!series.length) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Typography
                    variant="body2"
                    sx={{
                        color: 'text.secondary',
                        fontStyle: 'italic',
                    }}
                >

                    {tr("You don't have any series yet.")}
                </Typography>
                {seriesListButton}
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                minWidth: 0,
                pb: 1,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    flex: 1,
                    minWidth: 0,
                    ...stripScrollSx,
                }}
            >
                <IconButton
                    size="small"
                    onClick={goHome}
                    aria-label={tr("Go to calendar home")}
                    sx={{
                        bgcolor: 'action.hover',
                        '&:hover': { bgcolor: 'action.selected' },
                        boxShadow: 'none',
                    }}
                >
                    <HomeOutlinedIcon fontSize="small" />
                </IconButton>

                <Box sx={{ width: '1px', height: 24, flexShrink: 0, bgcolor: 'divider' }} />

                {series
                    .slice()
                    .sort((a, b) =>
                        a.seriesTitle.localeCompare(b.seriesTitle, ['el', 'en'], {
                            sensitivity: 'base',
                            ignorePunctuation: true,
                            numeric: true,
                        })
                    )
                    .map((s) => {
                    const isActive = s.eventSeriesId === currentSeriesId;
                    const userFill = userStyleForMatchingLabel(s.seriesTitle);

                    return (
                        <Button
                            key={s.eventSeriesId}
                            onClick={() => openSeries(s.eventSeriesId)}
                            variant="text"
                            size="small"
                            sx={{
                                flex: '0 0 auto',
                                textTransform: 'none',
                                fontWeight: isActive ? 600 : 500,
                                whiteSpace: 'nowrap',
                                borderRadius: 2,
                                px: 1.25,
                                py: 0.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                                color: 'text.primary',
                                '&:hover': {
                                    bgcolor: 'action.hover',
                                    borderColor: 'text.disabled',
                                },
                                ...(userFill
                                    ? {
                                          ...userFill,
                                          color: '#fff',
                                          borderColor: userFill.backgroundColor,
                                          '&:hover': {
                                              ...userFill,
                                              color: '#fff',
                                              borderColor: userFill.backgroundColor,
                                              filter: 'brightness(0.92)',
                                          },
                                      }
                                    : {}),
                                ...(isActive && !userFill
                                    ? {
                                          borderColor: 'primary.main',
                                          bgcolor: 'action.selected',
                                      }
                                    : {}),
                                ...(isActive && userFill
                                    ? {
                                          outline: '2px solid',
                                          outlineColor: 'primary.main',
                                          outlineOffset: 2,
                                      }
                                    : {}),
                            }}
                        >
                            {s.seriesTitle}
                        </Button>
                    );
                })}
            </Box>
            {seriesListButton}
        </Box>
    );
}
