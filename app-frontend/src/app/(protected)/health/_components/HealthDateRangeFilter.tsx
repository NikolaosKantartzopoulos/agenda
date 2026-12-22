'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import type { ReactNode } from 'react';
import { Box, Button, Stack } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';

import { useHealthDateRange } from '../_context/health-date-range-context';
import {
    getDateRangePresets,
    matchDateRangePreset,
    type DateRangePresetId,
} from '../_utils/dateRangePresets';
import { todayIso } from '../_utils/dateHelpers';
import { healthToolbarFieldSx, healthToolbarPresetButtonSx } from '../_utils/healthToolbarSx';

type SharedProps = {
    suffix?: ReactNode;
    spreadOnDesktop?: boolean;
};

type LocalProps = {
    from: string;
    to: string;
    onFromChange: (value: string) => void;
    onToChange: (value: string) => void;
    suffix?: ReactNode;
    sx?: SxProps<Theme>;
};

type Props =
    | ({ shared: true } & SharedProps)
    | ({ shared?: false } & LocalProps);

type FilterBodyProps = {
    from: string;
    to: string;
    highlightedPreset: DateRangePresetId | null;
    onApplyPreset: (id: DateRangePresetId) => void;
    onCommitFrom: (from: string) => void;
    onCommitTo: (to: string) => void;
    suffix?: ReactNode;
    spreadOnDesktop?: boolean;
    sx?: SxProps<Theme>;
};

function HealthDateRangeFilterBody({
    from,
    to,
    highlightedPreset,
    onApplyPreset,
    onCommitFrom,
    onCommitTo,
    suffix,
    spreadOnDesktop = false,
    sx,
}: FilterBodyProps) {
    const presets = React.useMemo(() => getDateRangePresets(), []);

    return (
        <Stack
            direction={{ xs: 'column', sm: 'row' }}
            useFlexGap
            sx={[{
                alignItems: { sm: 'center' },
                flexWrap: 'wrap',
                gap: { xs: 0.75, sm: 1 },
                width: '100%',
                ...(spreadOnDesktop && {
                    flexWrap: { xs: 'wrap', md: 'nowrap' },
                    justifyContent: { md: 'space-between' },
                    gap: { xs: 0.75, sm: 1, lg: 2 },
                }),
            }, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
        >
            <Stack
                direction="row"
                spacing={0.75}
                useFlexGap
                sx={{ width: { xs: '100%', sm: 'auto' }, alignItems: 'center' }}
            >
                <DateTimeField
                    label={tr("From")}
                    type="date"
                    size="small"
                    value={from}
                    onValueChange={(value) => value && value !== from && onCommitFrom(value)}
                    sx={healthToolbarFieldSx}
                />
                <DateTimeField
                    label={tr("To")}
                    type="date"
                    size="small"
                    value={to}
                    onValueChange={(value) => value && value !== to && onCommitTo(value)}
                    max={todayIso()}
                    sx={healthToolbarFieldSx}
                />
            </Stack>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${presets.length}, minmax(0, 1fr))`,
                    width: { xs: '100%', sm: 'max-content' },
                    maxWidth: '100%',
                    gap: 0.5,
                    alignItems: 'center',
                }}
            >
                {presets.map((preset) => (
                    <Button
                        key={preset.id}
                        type="button"
                        size="small"
                        variant={highlightedPreset === preset.id ? 'contained' : 'outlined'}
                        onClick={() => onApplyPreset(preset.id)}
                        sx={{ ...healthToolbarPresetButtonSx, px: { xs: 0, sm: 1 } }}
                    >
                        {preset.label}
                    </Button>
                ))}
            </Box>
            {suffix}
        </Stack>
    );
}

function SharedHealthDateRangeFilter({ suffix, spreadOnDesktop }: SharedProps) {
    const { from, to, activePresetId, applyPreset, setFrom, setTo } = useHealthDateRange();

    return (
        <HealthDateRangeFilterBody
            from={from}
            to={to}
            highlightedPreset={activePresetId}
            onApplyPreset={applyPreset}
            onCommitFrom={setFrom}
            onCommitTo={setTo}
            suffix={suffix}
            spreadOnDesktop={spreadOnDesktop}
        />
    );
}

function LocalHealthDateRangeFilter({ from, to, onFromChange, onToChange, suffix, sx }: LocalProps) {
    const [highlightedPreset, setHighlightedPreset] = React.useState<DateRangePresetId | null>(() =>
        matchDateRangePreset(from, to)
    );

    React.useEffect(() => {
        setHighlightedPreset(matchDateRangePreset(from, to));
    }, [from, to]);

    const presets = React.useMemo(() => getDateRangePresets(), []);

    return (
        <HealthDateRangeFilterBody
            from={from}
            to={to}
            highlightedPreset={highlightedPreset}
            onApplyPreset={(id) => {
                const preset = presets.find((p) => p.id === id);
                if (!preset) return;
                setHighlightedPreset(id);
                onFromChange(preset.from);
                onToChange(preset.to);
            }}
            onCommitFrom={(nextFrom) => {
                setHighlightedPreset(null);
                onFromChange(nextFrom);
            }}
            onCommitTo={(nextTo) => {
                setHighlightedPreset(null);
                onToChange(nextTo);
            }}
            suffix={suffix}
            sx={sx}
        />
    );
}

export default function HealthDateRangeFilter(props: Props) {
    if (props.shared) {
        return <SharedHealthDateRangeFilter suffix={props.suffix} spreadOnDesktop={props.spreadOnDesktop} />;
    }
    return (
        <LocalHealthDateRangeFilter
            from={props.from}
            to={props.to}
            onFromChange={props.onFromChange}
            onToChange={props.onToChange}
            suffix={props.suffix}
            sx={props.sx}
        />
    );
}
