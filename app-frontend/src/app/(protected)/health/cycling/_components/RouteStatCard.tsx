'use client';

import { Paper, Typography } from '@mui/material';

type Variant = 'summary' | 'range';

const VARIANT_STYLES: Record<
    Variant,
    { bg: string; accent: string; valueColor: string }
> = {
    summary: {
        bg: 'linear-gradient(145deg, #e3f2fd 0%, #f8fbff 100%)',
        accent: '#1976d2',
        valueColor: '#0d47a1',
    },
    range: {
        bg: 'linear-gradient(145deg, #e8f5e9 0%, #f9fdf7 100%)',
        accent: '#2e7d32',
        valueColor: '#1b5e20',
    },
};

const DARK_VARIANT_STYLES: Record<
    Variant,
    { bg: string; accent: string; valueColor: string }
> = {
    summary: {
        bg: 'linear-gradient(145deg, #13293d 0%, #101820 100%)',
        accent: '#42a5f5',
        valueColor: '#90caf9',
    },
    range: {
        bg: 'linear-gradient(145deg, #13291a 0%, #101814 100%)',
        accent: '#66bb6a',
        valueColor: '#a5d6a7',
    },
};

type Props = {
    label: string;
    value?: string;
    /** Prominent center stat (median/avg) for range cards. */
    centerValue?: string;
    /** Secondary min–max line for range cards. */
    minMaxValue?: string;
    variant?: Variant;
    /** Span two grid columns (e.g. long time min·med·max). */
    wide?: boolean;
};

export default function RouteStatCard({
    label,
    value,
    centerValue,
    minMaxValue,
    variant = 'summary',
    wide = false,
}: Props) {
    const tone = VARIANT_STYLES[variant];
    const darkTone = DARK_VARIANT_STYLES[variant];
    const isRangeLayout = centerValue != null && minMaxValue != null;

    return (
        <Paper
            elevation={0}
            sx={[
                {
                    height: '100%',
                    ...(wide && { gridColumn: 'span 2' }),
                    px: 2,
                    py: 1.75,
                    borderRadius: 2,
                    background: tone.bg,
                    borderLeft: `4px solid ${tone.accent}`,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    },
                },
                (theme) =>
                    theme.applyStyles('dark', {
                        background: darkTone.bg,
                        borderLeft: `4px solid ${darkTone.accent}`,
                        '&:hover': {
                            boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
                        },
                    }),
            ]}
        >
            <Typography
                variant="caption"
                sx={{
                    display: "block",
                    lineHeight: 1.3,
                    fontWeight: 600,
                    color: 'text.secondary',
                    mb: 0.5
                }}>
                {label}
            </Typography>
            {isRangeLayout ? (
                <>
                    <Typography
                        variant="body1"
                        sx={[
                            {
                                fontWeight: 800,
                                lineHeight: 1.2,
                                color: tone.valueColor,
                                fontVariantNumeric: 'tabular-nums',
                            },
                            (theme) => theme.applyStyles('dark', { color: darkTone.valueColor }),
                        ]}
                    >
                        {centerValue}
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{
                            color: "text.secondary",
                            mt: 0.5,
                            fontVariantNumeric: 'tabular-nums'
                        }}>
                        {minMaxValue}
                    </Typography>
                </>
            ) : (
                <Typography
                    variant="body1"
                    sx={[
                        {
                            fontSize: '1.15rem',
                            fontWeight: 700,
                            lineHeight: 1.3,
                            color: tone.valueColor,
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                        },
                        (theme) => theme.applyStyles('dark', { color: darkTone.valueColor }),
                    ]}
                >
                    {value ?? '—'}
                </Typography>
            )}
        </Paper>
    );
}
