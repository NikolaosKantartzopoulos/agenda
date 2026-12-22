import { Box } from '@mui/material';
import type { ReactNode } from 'react';

type Props = {
    children: ReactNode;
};

export default function MainContent({ children }: Props) {
    return (
        <Box
            component="main"
            sx={{
                width: '100%',
                minWidth: 0,
                maxWidth: 1280,
                mx: 'auto',
                '&:has([data-full-width-page])': { maxWidth: 'none' },
            }}
        >
            {children}
        </Box>
    );
}
