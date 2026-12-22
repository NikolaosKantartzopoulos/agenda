'use client';

import * as React from 'react';
import { Button, Stack } from '@mui/material';
import { HEALTH_TOOLBAR_CONTROL_HEIGHT, healthToolbarPresetButtonSx } from '../_utils/healthToolbarSx';

export type MinRideCountFilter = 1 | 2 | 3;

export const DEFAULT_MIN_RIDE_COUNT: MinRideCountFilter = 2;

const OPTIONS: MinRideCountFilter[] = [1, 2, 3];

type Props = {
    value: MinRideCountFilter;
    onChange: (value: MinRideCountFilter) => void;
};

export default function RouteRideCountFilter({ value, onChange }: Props) {
    return (
        <Stack
            direction="row"
            useFlexGap
            sx={{ gap: 0.5 }}
        >
            {OPTIONS.map((n) => (
                <Button
                    key={n}
                    type="button"
                    size="small"
                    variant={value === n ? 'contained' : 'outlined'}
                    onClick={() => onChange(n)}
                    sx={{ ...healthToolbarPresetButtonSx, width: HEALTH_TOOLBAR_CONTROL_HEIGHT, px: 0 }}
                >
                    {n}+
                </Button>
            ))}
        </Stack>
    );
}
