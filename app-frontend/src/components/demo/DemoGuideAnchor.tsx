'use client';

import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import DemoGuideBadge from '@/components/demo/DemoGuideBadge';

type DemoGuideAnchorProps = {
    show: boolean;
    children: React.ReactNode;
    badgeSx?: SxProps<Theme>;
};

export default function DemoGuideAnchor({ show, children, badgeSx }: DemoGuideAnchorProps) {
    if (!show) {
        return <>{children}</>;
    }

    return (
        <Box
            sx={{
                position: 'relative',
                display: 'inline-flex',
                overflow: 'visible',
                isolation: 'isolate',
            }}
        >
            {children}
            <DemoGuideBadge sx={badgeSx} />
        </Box>
    );
}
