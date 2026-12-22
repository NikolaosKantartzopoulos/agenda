'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Button, ButtonGroup } from '@mui/material';

/**
 * Keep in sync with calendar list pages.
 * Values: 'future' | 'All' | 'past'
 */
export type PastFilter = 'future' | 'All' | 'past';

type Props = {
    value: PastFilter;
    onChange: (value: PastFilter) => void;
    lockToFuture?: boolean;
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    orientation?: 'horizontal' | 'vertical';
};

export function PastEntriesFilter({
    value,
    onChange,
    lockToFuture = false,
    size = 'small',
    fullWidth = false,
    orientation = 'horizontal',
}: Props) {
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'flex-start',
                width: fullWidth ? '100%' : undefined,
            }}
        >
            <ButtonGroup
                size={size}
                orientation={orientation}
                fullWidth={fullWidth}
                aria-label={tr("Past/future filter")}
                sx={{
                    width: fullWidth ? '100%' : undefined,
                    '& .MuiButton-root': {
                        textTransform: 'none',
                        flex: fullWidth ? 1 : undefined,
                        minWidth: 0,
                    },
                }}
            >
                <Button
                    variant={value === 'past' ? 'contained' : 'outlined'}
                    onClick={() => onChange('past')}
                    disabled={lockToFuture}
                >

                    {tr("⏮ Past")}
                </Button>
                <Button
                    variant={value === "All" ? 'contained' : 'outlined'}
                    onClick={() => onChange('All')}
                    disabled={lockToFuture}
                >

                    {tr("⏳ All")}
                </Button>
                <Button
                    variant={value === 'future' ? 'contained' : 'outlined'}
                    onClick={() => onChange('future')}
                >

                    {tr("▶ Future")}
                </Button>
            </ButtonGroup>
        </Box>
    );
}
