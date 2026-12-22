import { Box } from '@mui/material';

import { pageContainerSx } from '@/lib/pageLayout';

export default function FinancesLayout({ children }: { children: React.ReactNode }) {
    return <Box sx={pageContainerSx}>{children}</Box>;
}
