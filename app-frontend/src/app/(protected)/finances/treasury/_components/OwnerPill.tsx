'use client';

import * as React from 'react';
import { Chip, Tooltip, Box, Stack, Typography } from '@mui/material';
import { contrastTextColor } from '@/lib/ui/contrast';

/**
 * Displays a small owner chip with optional color square.
 * Used in Treasury accounts tables and dialogs.
 */
export function OwnerPill({
                              username,
                              display,
                              color,
                              showLabel = true,
                          }: {
    username?: string | null;
    display?: string | null;
    color?: string | null;
    showLabel?: boolean;
}) {
    if (!username) return <Typography variant="body2" sx={{ opacity: 0.65 }}>—</Typography>;

    return (
        <Tooltip title={display || username}>
            <Stack direction="row" spacing={0.5} sx={{
                alignItems: "center"
            }}>
                {/*<Box*/}
                {/*    sx={{*/}
                {/*        width: 10,*/}
                {/*        height: 10,*/}
                {/*        borderRadius: '2px',*/}
                {/*        bgcolor: color || '#999',*/}
                {/*    }}*/}
                {/*/>*/}
                {showLabel && (
                    <Chip
                        size="small"
                        label={display || username}
                        sx={{
                            height: 18,
                            fontSize: '0.7rem',
                            bgcolor: color || '#999',
                            color: contrastTextColor(color || '#999'),
                        }}
                    />
                )}
            </Stack>
        </Tooltip>
    );
}
