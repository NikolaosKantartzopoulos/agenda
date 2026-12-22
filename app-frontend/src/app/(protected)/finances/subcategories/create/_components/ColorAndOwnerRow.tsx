'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Stack, TextField, Chip, Box, Typography } from '@mui/material';

type Props = {
    hexColor: string;
    onChangeColor: (hex: string) => void;
    ownerUsername: string | null;
    ownerLabel: string | null;
    onClearOwner: () => void;
};

export default function ColorAndOwnerRow({
                                             hexColor,
                                             onChangeColor,
                                             ownerUsername,
                                             ownerLabel,
                                             onClearOwner,
                                         }: Props) {
    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{
                alignItems: "center",
                width: '100%',

                // let items wrap instead of squeezing
                flexWrap: 'wrap',

                rowGap: 1
            }}>
            <TextField
                sx={{ width: '100%' }}
                label={tr("Color")}
                type="color"
                value={hexColor}
                onChange={(e) => onChangeColor(e.target.value)}
                slotProps={{
                    htmlInput: { 'aria-label': tr("Category color") },
                    inputLabel: { shrink: true }
                }} />
            {/* spacer */}
            <Box sx={{ flex: 1, minWidth: 8 }} />
            {ownerUsername && ownerLabel && (
                <Chip
                    size="small"
                    variant="outlined"
                    label={tr("Owner: {0}", [ownerLabel])}
                    onDelete={onClearOwner}
                    sx={{ flexShrink: 0 }}
                />
            )}
        </Stack>
    );
}
