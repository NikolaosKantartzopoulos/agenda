'use client';

import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import {
    DEMO_GUIDE_BADGE_GRADIENT,
    DEMO_GUIDE_BADGE_PULSE,
} from '@/components/demo/demoPerformanceStoryVisuals';
import { Z_DEMO_TOUR_BADGE, Z_LOCAL_BASE } from '@/lib/zIndex';

/** Inset top-left on navbar buttons — stays inside the button to avoid Stack overflow clipping. */
export const NAVBAR_GUIDE_BADGE_SX: SxProps<Theme> = {
    top: 2,
    left: 16,
    right: 'auto',
    bottom: 'auto',
    zIndex: Z_DEMO_TOUR_BADGE,
};

type DemoGuideBadgeProps = {
    sx?: SxProps<Theme>;
    /** Shadow-only pulse — avoids scale transform clipping in overflow containers. */
    inset?: boolean;
    /** Smaller badge for dense navbar chrome. */
    compact?: boolean;
};

const badgeSurfaceSx = (inset: boolean, compact: boolean): SxProps<Theme> => {
    const size = compact ? 17 : 22;
    const border = compact ? '1.5px' : '2px';
    const shadowBase = compact ? '0 2px 8px rgba(234, 88, 12, 0.4)' : '0 4px 14px rgba(234, 88, 12, 0.45)';
    const shadowPulse = compact ? '0 4px 12px rgba(234, 88, 12, 0.5)' : '0 6px 18px rgba(234, 88, 12, 0.55)';
    const pulseRing = compact ? '8px' : '10px';

    return {
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        background: DEMO_GUIDE_BADGE_GRADIENT,
        border: `${border} solid rgba(255, 255, 255, 0.9)`,
        boxShadow: shadowBase,
        pointerEvents: 'none',
        animation: inset ? 'demoGuideBadgeNavbarPulse 1.8s ease-in-out infinite' : 'demoGuideBadgePulse 1.8s ease-in-out infinite',
        '@keyframes demoGuideBadgePulse': {
            '0%, 100%': {
                transform: 'scale(1)',
                boxShadow: `${shadowBase}, 0 0 0 0 ${DEMO_GUIDE_BADGE_PULSE}`,
            },
            '50%': {
                transform: compact ? 'scale(1.08)' : 'scale(1.12)',
                boxShadow: `${shadowPulse}, 0 0 0 ${pulseRing} rgba(245, 158, 11, 0)`,
            },
        },
        '@keyframes demoGuideBadgeNavbarPulse': {
            '0%, 100%': {
                boxShadow: `${shadowBase}, 0 0 0 0 ${DEMO_GUIDE_BADGE_PULSE}`,
            },
            '50%': {
                boxShadow: `${shadowPulse}, 0 0 0 ${pulseRing} rgba(245, 158, 11, 0)`,
            },
        },
    };
};

export default function DemoGuideBadge({ sx, inset = false, compact = false }: DemoGuideBadgeProps) {
    return (
        <Box
            aria-hidden
            sx={[
                {
                    position: 'absolute',
                    top: compact ? -4 : -6,
                    right: compact ? -4 : -6,
                    zIndex: Z_LOCAL_BASE,
                },
                ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
            ]}
        >
            <Box sx={badgeSurfaceSx(inset, compact)}>
                <PriorityHighIcon sx={{ fontSize: compact ? 11 : 14 }} />
            </Box>
        </Box>
    );
}
