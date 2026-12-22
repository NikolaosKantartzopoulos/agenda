'use client';

import { GlobalStyles } from '@mui/material';
import { useTypographyPreferences } from '@/lib/prefs/useTypographyPreferences';

export default function AppTypography() {
    const { textSize, headerSize, smallTextSize } = useTypographyPreferences();

    return (
        <GlobalStyles styles={{
            ':root': {
                '--app-text-size': `${Number(textSize) / 16}rem`,
                '--app-header-size': `${Number(headerSize) / 16}rem`,
                '--app-small-text-size': `${Number(smallTextSize) / 16}rem`,
            },
        }} />
    );
}
