'use client';

import { translate as tr } from '@/i18n/translate';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import type { RouteAggregateMode } from '../_utils/routeAggregateMode';
import { healthToolbarButtonSx } from '../_utils/healthToolbarSx';
import { healthRouteAggregateLabels } from '../_utils/healthUiLabels';

type Props = {
    value: RouteAggregateMode;
    onChange: (mode: RouteAggregateMode) => void;
};

export default function RouteAggregateModeToggle({ value, onChange }: Props) {
    return (
        <ToggleButtonGroup
            size="small"
            exclusive
            value={value}
            onChange={(_, next: RouteAggregateMode | null) => {
                if (next) onChange(next);
            }}
            aria-label={tr("Route stats aggregate")}
            sx={{ '& .MuiToggleButton-root': { ...healthToolbarButtonSx, px: { xs: 0.75, sm: 1 } } }}
        >
            <ToggleButton value="median" aria-label={healthRouteAggregateLabels.median}>
                {healthRouteAggregateLabels.median}
            </ToggleButton>
            <ToggleButton value="avg" aria-label={healthRouteAggregateLabels.avg}>
                {healthRouteAggregateLabels.avg}
            </ToggleButton>
        </ToggleButtonGroup>
    );
}
