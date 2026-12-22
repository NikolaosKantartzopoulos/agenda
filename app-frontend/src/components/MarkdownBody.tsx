'use client';

import { Box, type SxProps, type Theme } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import { markdownRemarkPlugins } from '@/lib/markdown';
import { markdownBodySx } from '@/lib/ui/markdownStyles';

export default function MarkdownBody({ children, sx, title }: {
    children: string;
    sx?: SxProps<Theme>;
    title?: string;
}) {
    return (
        <Box title={title} sx={[markdownBodySx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}>
            <ReactMarkdown remarkPlugins={markdownRemarkPlugins}>{children}</ReactMarkdown>
        </Box>
    );
}
