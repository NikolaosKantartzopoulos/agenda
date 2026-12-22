'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    CardActionArea,
    Divider,
    Stack,
    Typography,
} from '@mui/material';

import type { DailyLogDto, HrZoneBpmLimits } from '../../_types/health-types';
import { burnedCellStyle, cellSx } from '../../_utils/healthColors';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { healthColumnLabels } from '../../_utils/healthUiLabels';
import { hrZoneBpmCellStyle } from '../../_utils/hrZoneBpm';
import RouteLink from './RouteLink';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../_utils/routeColors';

type Props = {
    rows: DailyLogDto[];
    allRidesForStats: DailyLogDto[];
    hrZoneBpm: HrZoneBpmLimits;
    onOpenDay?: (logDate: string) => void;
};

function metric(label: string, value: string | number, bgcolor?: string, color?: string) {
    const labelColor = bgcolor ? 'inherit' : 'text.secondary';
    const valueColor = bgcolor ? 'inherit' : 'text.primary';

    return (
        <Box
            sx={{
                px: 1,
                py: 0.5,
                borderRadius: 1,
                ...(bgcolor
                    ? cellSx({ bgcolor, color: color ?? 'text.primary' })
                    : { bgcolor: 'action.hover', color: 'text.primary' }),
            }}
        >
            <Typography variant="caption" sx={{ color: labelColor, display: 'block' }}>
                {label}
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    fontWeight: 600,
                    color: valueColor
                }}>
                {value}
            </Typography>
        </Box>
    );
}

export default function CyclingRideMobileList({
    rows,
    allRidesForStats,
    hrZoneBpm,
    onOpenDay,
}: Props) {
    const routeColorIndexMap = React.useMemo(
        () =>
            buildRouteColorIndexMap(
                allRidesForStats.map((r) => r.cycling?.routeDescription)
            ),
        [allRidesForStats]
    );

    if (rows.length === 0) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    py: 2,
                    display: { xs: 'block', md: 'none' }
                }}>{tr("No rides in this date range.")}
                            </Typography>
        );
    }

    return (
        <Stack
            spacing={1.5}
            divider={<Divider />}
            sx={{ display: { xs: 'flex', md: 'none' } }}
        >
            {rows.map((row) => {
                const c = row.cycling!;
                const routeStyle = routeDescriptionCellStyle(
                    c.routeDescription,
                    routeColorIndexMap
                );
                const avgHrStyle = hrZoneBpmCellStyle(c.avgHr ?? null, hrZoneBpm);
                const maxHrStyle = hrZoneBpmCellStyle(c.maxHr ?? null, hrZoneBpm);
                const burnedStyle = burnedCellStyle(c.caloriesBurned);

                return (
                    <CardActionArea
                        key={row.logDate}
                        onClick={onOpenDay ? () => onOpenDay(row.logDate) : undefined}
                        disabled={!onOpenDay}
                    >
                        <Typography variant="subtitle2" gutterBottom sx={{
                            fontWeight: 700
                        }}>
                            {formatDisplayDate(row.logDate)}
                        </Typography>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                gap: 0.75,
                            }}
                        >
                            {metric('km', c.distanceKm ?? '—')}
                            {metric(tr("Avg S"), c.avgSpeed ?? '—')}
                            {metric(tr("Max S"), c.maxSpeed ?? '—')}
                            {metric(tr("Avg HR"), c.avgHr ?? '—', avgHrStyle.bgcolor, avgHrStyle.color)}
                            {metric(tr("Max HR"), c.maxHr ?? '—', maxHrStyle.bgcolor, maxHrStyle.color)}
                            {metric(tr("Moving"), c.movingTime ?? '—')}
                            {metric(tr("Elev"), c.elevationGain ?? '—')}
                            {metric(tr("Cal/min"), c.caloriesPerMin ?? '—')}
                            {metric(
                                healthColumnLabels.burned,
                                c.caloriesBurned ?? '—',
                                burnedStyle.bgcolor,
                                burnedStyle.color
                            )}
                        </Box>
                        {c.routeDescription?.trim() && (
                            <Box
                                sx={{
                                    mt: 1,
                                    p: 1,
                                    borderRadius: 1,
                                    ...cellSx(routeStyle),
                                    wordBreak: 'break-word',
                                }}
                            >
                                <RouteLink
                                    routeDescription={c.routeDescription}
                                    sx={{ fontWeight: 600 }}
                                />
                            </Box>
                        )}
                    </CardActionArea>
                );
            })}
        </Stack>
    );
}
