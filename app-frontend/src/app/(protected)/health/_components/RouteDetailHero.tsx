'use client';

import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import NextLink from 'next/link';
import type { CellStyle } from '../_utils/healthColors';
import { healthRouteStatLabels, healthRunningRouteStatLabels } from '../_utils/healthUiLabels';
import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import RouteAggregateModeToggle from './RouteAggregateModeToggle';

const heroButtonSx = [
    {
        bgcolor: 'rgba(255,255,255,0.92)',
        color: 'text.primary',
        boxShadow: 1,
        '&:hover': { bgcolor: '#fff' },
    },
    (theme: Theme) =>
        theme.applyStyles('dark', {
            bgcolor: 'rgba(255,255,255,0.10)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.16)' },
        }),
];

type Props = {
    activity: 'cycling' | 'running';
    routeLabel: string;
    rideCount: number;
    routeStyle: CellStyle;
    onBack: () => void;
    backLabel?: string;
    overline?: string;
    graphsHref?: string | null;
    aggregateMode: RouteAggregateMode;
    onAggregateModeChange: (mode: RouteAggregateMode) => void;
    aggregateBesideTitleOnMobile?: boolean;
};

export default function RouteDetailHero({
    activity,
    routeLabel,
    rideCount,
    routeStyle,
    onBack,
    backLabel,
    overline,
    graphsHref,
    aggregateMode,
    onAggregateModeChange,
    aggregateBesideTitleOnMobile = false,
}: Props) {
    const [labels, countUnit] = activity === 'cycling'
        ? [healthRouteStatLabels, rideCount === 1 ? 'ride' : 'rides']
        : [healthRunningRouteStatLabels, rideCount === 1 ? 'run' : 'runs'];
    const aggregateToggle = (
        <RouteAggregateModeToggle value={aggregateMode} onChange={onAggregateModeChange} />
    );

    return (
        <Box
            sx={[
                {
                    borderRadius: 2,
                    overflow: 'hidden',
                    background: `linear-gradient(135deg, ${routeStyle.bgcolor} 0%, #ffffff 50%, ${routeStyle.bgcolor} 100%)`,
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0 4px 20px rgba(25, 118, 210, 0.08)',
                },
                (theme) =>
                    theme.applyStyles('dark', {
                        background: `linear-gradient(135deg, color-mix(in srgb, ${routeStyle.bgcolor} 28%, #121212) 0%, #1a1a1a 50%, color-mix(in srgb, ${routeStyle.bgcolor} 28%, #121212) 100%)`,
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
                    }),
            ]}
        >
            <Stack spacing={2} sx={{ p: { xs: 2, md: 3 } }}>
                <Stack
                    direction="row"
                    useFlexGap
                    sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1
                    }}>
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={onBack}
                            size="small"
                            variant="contained"
                            sx={heroButtonSx}
                        >
                            {backLabel ?? labels.backToCycling}
                        </Button>
                        {graphsHref ? (
                            <Button
                                component={NextLink}
                                href={graphsHref}
                                startIcon={<BarChartOutlinedIcon />}
                                size="small"
                                variant="contained"
                                sx={heroButtonSx}
                            >
                                {labels.graphs}
                            </Button>
                        ) : null}
                    </Stack>
                    {aggregateBesideTitleOnMobile ? (
                        <Box sx={{ display: { xs: 'none', md: 'flex' } }}>{aggregateToggle}</Box>
                    ) : aggregateToggle}
                </Stack>

                <Stack
                    direction="row"
                    spacing={aggregateBesideTitleOnMobile ? { xs: 1, md: 1.5 } : 1.5}
                    useFlexGap
                    sx={{ alignItems: 'flex-start' }}
                >
                    <Box
                        sx={[
                            {
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 48,
                                height: 48,
                                borderRadius: 2,
                                bgcolor: 'rgba(255,255,255,0.85)',
                                color: 'primary.main',
                                flexShrink: 0,
                            },
                            (theme) =>
                                theme.applyStyles('dark', {
                                    bgcolor: 'rgba(255,255,255,0.08)',
                                }),
                        ]}
                    >
                        <RouteOutlinedIcon />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                            variant="overline"
                            sx={[
                                { color: 'primary.dark', fontWeight: 700, letterSpacing: 1.2 },
                                (theme) => theme.applyStyles('dark', { color: 'primary.main' }),
                            ]}
                        >
                            {overline ?? labels.pageTitle}
                        </Typography>
                        <Typography
                            variant="body1"
                            component="h1"
                            sx={[
                                {
                                    fontWeight: 700,
                                    lineHeight: 1.25,
                                    color: routeStyle.color,
                                    wordBreak: 'break-word',
                                },
                                (theme) =>
                                    theme.applyStyles('dark', {
                                        color: theme.vars?.palette.text.primary ?? '#fff',
                                    }),
                            ]}
                        >
                            {routeLabel}
                        </Typography>
                        <Chip
                            size="small"
                            label={`${rideCount} ${countUnit}`}
                            sx={{
                                mt: 1,
                                fontWeight: 600,
                                bgcolor: 'primary.main',
                                color: 'primary.contrastText',
                            }}
                        />
                    </Box>
                    {aggregateBesideTitleOnMobile && (
                        <Box
                            sx={{
                                display: { xs: 'flex', md: 'none' },
                                alignSelf: 'center',
                                flexShrink: 0,
                            }}
                        >
                            {aggregateToggle}
                        </Box>
                    )}
                </Stack>
            </Stack>
        </Box>
    );
}
