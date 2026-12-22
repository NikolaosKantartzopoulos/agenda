'use client';

import type { ReactNode } from 'react';
import MarkdownBody from '@/components/MarkdownBody';

type Props = {
    note?: string | null;
    empty?: ReactNode;
    lineClamp?: number;
    color?: string;
};

export default function TxNoteMarkdown({ note, empty = '—', lineClamp, color = 'text.primary' }: Props) {
    const value = note?.trim();
    if (!value) return <>{empty}</>;

    return (
        <MarkdownBody
            title={note ?? ''}
            sx={{
                p: 0,
                color,
                overflow: lineClamp ? 'hidden' : 'visible',
                display: lineClamp ? '-webkit-box' : 'block',
                WebkitLineClamp: lineClamp,
                WebkitBoxOrient: lineClamp ? 'vertical' : undefined,
            }}
        >
            {value}
        </MarkdownBody>
    );
}
