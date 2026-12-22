import { Box } from '@mui/material';

import TargetsSubnav from './_components/TargetsSubnav';
import { pageContainerSx } from '@/lib/pageLayout';

export default function TargetsLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={pageContainerSx}>
            <TargetsSubnav />
            {children}
        </Box>
    );
}
