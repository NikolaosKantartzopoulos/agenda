import { Box } from '@mui/material';

import { pageContainerHomeSx } from '@/lib/pageLayout';

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={{ ...pageContainerHomeSx, p: 2}}>{children}</Box>
    );
}
