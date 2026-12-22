'use client';

import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Link as MuiLink } from '@mui/material';
import { buildRouteDetailHref } from '../_utils/routeParam';

type Props = {
    routeDescription: string | null | undefined;
    /** Display text; defaults to trimmed route. */
    children?: ReactNode;
    sx?: object;
};

export default function RouteLink({ routeDescription, children, sx }: Props) {
    const href = buildRouteDetailHref(routeDescription);
    const text = children ?? routeDescription?.trim();

    if (!href || !text) {
        return <>{text || '—'}</>;
    }

    return (
        <MuiLink
            component={NextLink}
            href={href}
            underline="hover"
            onClick={(e) => e.stopPropagation()}
            sx={{ color: 'inherit', fontSize: 'inherit', ...sx }}
        >
            {text}
        </MuiLink>
    );
}
