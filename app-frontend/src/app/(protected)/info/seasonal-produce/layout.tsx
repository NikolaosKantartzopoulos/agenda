import RecipesSubnav from '../../recipes/_components/RecipesSubnav';
import { Box } from '@mui/material';

import { pageContainerSx } from '@/lib/pageLayout';

export default function SeasonalProduceLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={pageContainerSx}>
            <RecipesSubnav />
            {children}
        </Box>
    );
}
