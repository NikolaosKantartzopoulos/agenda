'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import type { SxProps, Theme } from '@mui/material/styles';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
} from '@mui/material';
import DemoPerformanceStoryIcon from '@/components/demo/DemoPerformanceStoryIcon';
import {
    DEMO_PERFORMANCE_STORY_FOCUS,
    DEMO_PERFORMANCE_STORY_GRADIENT,
    DEMO_PERFORMANCE_STORY_PULSE,
    DEMO_SECURITY_STORY_FOCUS,
    DEMO_SECURITY_STORY_GRADIENT,
    DEMO_SECURITY_STORY_PULSE,
} from '@/components/demo/demoPerformanceStoryVisuals';
import {
    DEMO_STORY_PILL_LAYOUT,
    demoStoryPillLabelSx,
    demoStoryPillTriggerSx,
} from '@/components/demo/demoStoryPillStyles';
import { Z_LOCAL_BASE, zDemoTourTrigger } from '@/lib/zIndex';

type DemoTourStoryVisual = 'performance' | 'security';

const STORY_VISUALS: Record<
    DemoTourStoryVisual,
    {
        gradient: string;
        pulse: string;
        focus: string;
        shadowBase: string;
        shadowPulse: string;
        pulseFade: string;
        Icon: React.ElementType;
    }
> = {
    performance: {
        gradient: DEMO_PERFORMANCE_STORY_GRADIENT,
        pulse: DEMO_PERFORMANCE_STORY_PULSE,
        focus: DEMO_PERFORMANCE_STORY_FOCUS,
        shadowBase: '0 8px 28px rgba(8, 145, 178, 0.45)',
        shadowPulse: '0 12px 36px rgba(8, 145, 178, 0.55)',
        pulseFade: 'rgba(6, 182, 212, 0)',
        Icon: DemoPerformanceStoryIcon,
    },
    security: {
        gradient: DEMO_SECURITY_STORY_GRADIENT,
        pulse: DEMO_SECURITY_STORY_PULSE,
        focus: DEMO_SECURITY_STORY_FOCUS,
        shadowBase: '0 8px 28px rgba(79, 70, 229, 0.45)',
        shadowPulse: '0 12px 36px rgba(79, 70, 229, 0.55)',
        pulseFade: 'rgba(99, 102, 241, 0)',
        Icon: ShieldOutlinedIcon,
    },
};

type DemoTourExplainerButtonProps = {
    show: boolean;
    ariaLabel: string;
    dialogTitle: string;
    children: React.ReactNode;
    compact?: boolean;
    dialogMaxWidth?: 'xs' | 'sm';
    wrapperSx?: SxProps<Theme>;
    /** Performance: speedometer; security: shield. */
    storyVisual?: DemoTourStoryVisual;
    /** Optional pill label shown to the right of the icon (e.g. home page CTA). */
    label?: string;
};

export default function DemoTourExplainerButton({
    show,
    ariaLabel,
    dialogTitle,
    children,
    compact = false,
    dialogMaxWidth = 'sm',
    wrapperSx,
    storyVisual = 'performance',
    label,
}: DemoTourExplainerButtonProps) {
    const [open, setOpen] = React.useState(false);

    if (!show) {
        return null;
    }

    const { gradient, pulse, focus, shadowBase, shadowPulse, pulseFade, Icon } = STORY_VISUALS[storyVisual];
    const buttonSize = compact ? 32 : { xs: 40, sm: 44 };
    const iconSize = compact ? 20 : 30;
    const compactShadowBase = compact ? shadowBase.replace('8px 28px', '4px 16px') : shadowBase;
    const compactShadowPulse = compact ? shadowPulse.replace('12px 36px', '8px 22px') : shadowPulse;
    const pulseRing = compact ? '10px' : '14px';
    const pillLayout = DEMO_STORY_PILL_LAYOUT.md;

    const iconOnlyTriggerSx = {
        color: '#fff',
        background: gradient,
        border: compact ? '1.5px solid rgba(255, 255, 255, 0.35)' : '2px solid rgba(255, 255, 255, 0.35)',
        boxShadow: compactShadowBase,
        animation: 'demoTourExplainerPulse 2.2s ease-in-out infinite',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        cursor: 'pointer',
        '@keyframes demoTourExplainerPulse': {
            '0%, 100%': {
                boxShadow: `${compactShadowBase}, 0 0 0 0 ${pulse}`,
            },
            '50%': {
                boxShadow: `${compactShadowPulse}, 0 0 0 ${pulseRing} ${pulseFade}`,
            },
        },
        '&:hover': {
            animation: 'none',
            transform: 'scale(1.08)',
            boxShadow: compactShadowPulse,
            background: gradient,
        },
        '&:focus-visible': {
            outline: `3px solid ${focus}`,
            outlineOffset: 3,
        },
    } as const;

    return (
        <>
            <Box
                sx={[
                    {
                        position: 'relative',
                        display: 'inline-flex',
                        flexShrink: 0,
                        overflow: 'visible',
                        p: label ? 0 : compact ? 0 : 0.75,
                        zIndex: (theme) => (open ? Z_LOCAL_BASE : zDemoTourTrigger(theme)),
                    },
                    ...(Array.isArray(wrapperSx) ? wrapperSx : wrapperSx ? [wrapperSx] : []),
                ]}
            >
                {label ? (
                    <Box
                        component="button"
                        type="button"
                        aria-label={ariaLabel}
                        onClick={() => setOpen(true)}
                        sx={
                            compact
                                ? {
                                    ...iconOnlyTriggerSx,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 0.75,
                                    px: 1.25,
                                    py: 0.75,
                                    minHeight: 40,
                                    borderRadius: 999,
                                    font: 'inherit',
                                }
                                : demoStoryPillTriggerSx('md', {
                                    gradient,
                                    pulse,
                                    focus,
                                    pulseFade,
                                })
                        }
                    >
                        <Icon
                            sx={{
                                fontSize: compact ? 20 : pillLayout.icon,
                                flexShrink: 0,
                            }}
                        />
                        <Box
                            component="span"
                            sx={
                                compact
                                    ? {
                                        fontSize: '0.6875rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.01em',
                                        lineHeight: 1.1,
                                        whiteSpace: 'nowrap',
                                    }
                                    : demoStoryPillLabelSx('md')
                            }
                        >
                            {label}
                        </Box>
                    </Box>
                ) : (
                    <IconButton
                        aria-label={ariaLabel}
                        onClick={() => setOpen(true)}
                        sx={{
                            width: buttonSize,
                            height: buttonSize,
                            ...iconOnlyTriggerSx,
                        }}
                    >
                        <Icon sx={{ fontSize: iconSize }} />
                    </IconButton>
                )}
            </Box>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth={dialogMaxWidth} fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>{dialogTitle}</DialogTitle>
                <DialogContent dividers>{children}</DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button variant="contained" onClick={() => setOpen(false)}>

                        {tr("Got it")}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
