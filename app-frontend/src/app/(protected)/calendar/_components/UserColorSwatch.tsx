'use client';

import { Box } from '@mui/material';

type Props = {
    color?: string | null;
};

export default function UserColorSwatch({ color }: Props) {
    if (color) {
        return (
            <Box
                sx={{
                    width: 14,
                    height: 14,
                    borderRadius: 0.75,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: color,
                    mr: 1,
                    flex: '0 0 14px',
                }}
            />
        );
    }

    return (
        <Box
            sx={{
                width: 14,
                height: 14,
                borderRadius: 0.75,
                border: '1px dashed',
                borderColor: 'divider',
                mr: 1,
                flex: '0 0 14px',
            }}
        />
    );
}
