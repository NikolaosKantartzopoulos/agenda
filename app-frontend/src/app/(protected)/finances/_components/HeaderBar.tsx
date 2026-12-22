'use client';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Stack, Typography, Button } from '@mui/material';

export default function HeaderBar({
                                      title,
                                      right,
                                      onReload,
                                  }: {
    title: string;
    right?: React.ReactNode;
    onReload?: () => void;
}) {
    return (
        <Stack
            direction="row"
            sx={{
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1
            }}>
            <Typography component="h1" variant="body1" sx={{
                fontWeight: 700
            }}>{title}</Typography>
            <Stack direction="row" spacing={1} sx={{
                alignItems: "center"
            }}>
                {right}
                {onReload && <Button size="small" variant="outlined" onClick={onReload}>{tr("Reload")}</Button>}
            </Stack>
        </Stack>
    );
}
