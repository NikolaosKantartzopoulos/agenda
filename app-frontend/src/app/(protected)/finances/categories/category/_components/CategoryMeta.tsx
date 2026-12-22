'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Chip, Divider, Stack, Typography, Box } from '@mui/material';
import ColorLensIcon from '@mui/icons-material/ColorLens';

type Props = {
    transactionLabel: string;
    isIncome: boolean;
    colorHex: string | null;
    explicitHex: string | null;
};

export default function CategoryMeta({ transactionLabel, isIncome, colorHex, explicitHex }: Props) {
    return (
        <Stack
            direction="row"
            spacing={2}
            sx={{
                alignItems: "center",
                flexWrap: "wrap"
            }}>
            <Chip label={transactionLabel} color={isIncome ? 'success' : 'default'} variant="filled" />
            <Divider orientation="vertical" flexItem />
            <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
            }}>
                <ColorLensIcon fontSize="small" />
                <Typography variant="body2">

                    {tr("Color:&nbsp;")}<b>{explicitHex ?? '—'}</b>
                </Typography>
                <Box
                    sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '4px',
                        border: '1px solid rgba(0,0,0,0.2)',
                        bgcolor: colorHex || 'transparent',
                    }}
                />
            </Stack>
        </Stack>
    );
}
