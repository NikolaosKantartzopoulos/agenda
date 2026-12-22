import { Box } from '@mui/material';

import RecipesSubnav from './_components/RecipesSubnav';
import { pageContainerSx } from '@/lib/pageLayout';

export default function RecipesLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={pageContainerSx}>
            <RecipesSubnav />
            {children}
        </Box>
    );
}
