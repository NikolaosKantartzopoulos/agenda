import type { SxProps, Theme } from '@mui/material/styles';

export type DemoStoryPillSize = 'md' | 'lg';

export const DEMO_STORY_PILL_LAYOUT: Record<
    DemoStoryPillSize,
    {
        minHeight: number;
        px: number;
        py: number;
        gap: number;
        icon: number;
        fontSize: string;
        fontWeight: number;
        letterSpacing: string;
        border: string;
        shadowBase: string;
        shadowPulse: string;
        pulseRing: string;
    }
> = {
    md: {
        minHeight: 48,
        px: 2,
        py: 1.25,
        gap: 1,
        icon: 26,
        fontSize: '1.05rem',
        fontWeight: 800,
        letterSpacing: '0.02em',
        border: '2px solid rgba(255, 255, 255, 0.35)',
        shadowBase: '0 8px 28px rgba(8, 145, 178, 0.45)',
        shadowPulse: '0 12px 36px rgba(8, 145, 178, 0.55)',
        pulseRing: '14px',
    },
    lg: {
        minHeight: 56,
        px: 2.75,
        py: 1.5,
        gap: 1.25,
        icon: 32,
        fontSize: '1.15rem',
        fontWeight: 800,
        letterSpacing: '0.02em',
        border: '2px solid rgba(255, 255, 255, 0.4)',
        shadowBase: '0 10px 32px rgba(8, 145, 178, 0.48)',
        shadowPulse: '0 14px 40px rgba(8, 145, 178, 0.58)',
        pulseRing: '16px',
    },
};

type StoryVisualTokens = {
    gradient: string;
    pulse: string;
    focus: string;
    pulseFade?: string;
};

export function demoStoryPillTriggerSx(
    size: DemoStoryPillSize,
    visual: StoryVisualTokens,
): SxProps<Theme> {
    const layout = DEMO_STORY_PILL_LAYOUT[size];
    const pulseFade = visual.pulseFade ?? 'rgba(6, 182, 212, 0)';

    return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: layout.gap,
        px: layout.px,
        py: layout.py,
        minHeight: layout.minHeight,
        borderRadius: 999,
        textDecoration: 'none',
        color: '#fff',
        background: visual.gradient,
        border: layout.border,
        boxShadow: layout.shadowBase,
        animation: 'demoStoryPillPulse 2.2s ease-in-out infinite',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        cursor: 'pointer',
        font: 'inherit',
        '@keyframes demoStoryPillPulse': {
            '0%, 100%': {
                boxShadow: `${layout.shadowBase}, 0 0 0 0 ${visual.pulse}`,
            },
            '50%': {
                boxShadow: `${layout.shadowPulse}, 0 0 0 ${layout.pulseRing} ${pulseFade}`,
            },
        },
        '&:hover': {
            animation: 'none',
            transform: 'scale(1.08)',
            boxShadow: layout.shadowPulse,
            background: visual.gradient,
            color: '#fff',
        },
        '&:focus-visible': {
            outline: `3px solid ${visual.focus}`,
            outlineOffset: 3,
        },
    };
}

export function demoStoryPillLabelSx(size: DemoStoryPillSize): SxProps<Theme> {
    const layout = DEMO_STORY_PILL_LAYOUT[size];
    return {
        fontSize: layout.fontSize,
        fontWeight: layout.fontWeight,
        letterSpacing: layout.letterSpacing,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
    };
}
