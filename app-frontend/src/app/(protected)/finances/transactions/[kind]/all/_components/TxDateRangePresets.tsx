'use client';

import { Box, Button, Stack } from '@mui/material';
import type { FiltersState } from '../../../_components/types';
import {
    applyTxDatePreset,
    isTxDatePresetActive,
    TX_DATE_PRESETS_DESKTOP,
    TX_DATE_PRESETS_MOBILE,
    type DateRangePreset,
} from '../../../_utils/txDateRange';

type Props = {
    filters: Pick<FiltersState, 'dateFrom' | 'dateTo'>;
    toDateOnly: (d: Date) => string;
    onApply: (patch: Pick<FiltersState, 'dateFrom' | 'dateTo'>) => void;
    variant: 'desktop' | 'mobile';
};

export default function TxDateRangePresets({ filters, toDateOnly, onApply, variant }: Props) {
    const presets: DateRangePreset[] = variant === 'desktop' ? TX_DATE_PRESETS_DESKTOP : TX_DATE_PRESETS_MOBILE;

    const buttons = presets.map((opt) => {
        const isActive = isTxDatePresetActive(filters, opt, toDateOnly, variant);
        return (
            <Button
                key={opt.label}
                size="small"
                variant={isActive ? 'contained' : 'outlined'}
                sx={
                    variant === 'mobile'
                        ? {
                            width: '100%',
                            minWidth: 0,
                            px: 0.5,
                            borderRadius: 999,
                            textTransform: 'none',
                        }
                        : undefined
                }
                onClick={() => onApply(applyTxDatePreset(opt, toDateOnly))}
            >
                {opt.label}
            </Button>
        );
    });

    if (variant === 'mobile') {
        return (
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(6, 1fr)',
                    gap: 0.5,
                    pb: 0.5,
                }}
            >
                {buttons}
            </Box>
        );
    }

    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{
                flex: 1,
                justifyContent: { xs: 'flex-start', md: 'flex-end' },
                flexWrap: 'wrap',
            }}
        >
            {buttons}
        </Stack>
    );
}
