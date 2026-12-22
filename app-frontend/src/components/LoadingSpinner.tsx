'use client';

import { Box, CircularProgress } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

export type LoadingSpinnerProps = {
    /** Spinner diameter in px. Default 40 (18 when inline). */
    size?: number;
    /** Full-width centered layout. Default true. */
    centered?: boolean;
    /** Compact spinner for buttons/toolbars. Skips full-width centering. */
    inline?: boolean;
    sx?: SxProps<Theme>;
};

export default function LoadingSpinner({
    size,
    centered = true,
    inline = false,
    sx,
}: LoadingSpinnerProps) {
    const resolvedSize = size ?? (inline ? 18 : 40);
    const spinner = <CircularProgress size={resolvedSize} />;

    if (inline || !centered) {
        return (
            <Box
                component="span"
                sx={[{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center"
                }, ...(Array.isArray(sx) ? sx : [sx])]}>
                {spinner}
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                py: 6,
                minHeight: 160,
                ...sx
            }}>
            {spinner}
        </Box>
    );
}
