'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, ToggleButtonGroup, ToggleButton, Stack, Button } from '@mui/material';
import { MonthIso, fmtMonth } from '@/lib/month-helpers';
import {grid} from "@mui/system";

type Props = {
    label?: string;
    months: MonthIso[];                       // ascending (oldest → newest)
    start: MonthIso | null;                   // controlled
    end: MonthIso | null;                     // controlled
    onChange: (nextStart: MonthIso | null, nextEnd: MonthIso | null) => void;
    disabled?: boolean;
    allowClearStart?: boolean;                // default true
    clearStartLabel?: string;                 // default "Clear start"
};

export default function MonthsRangeChooser({
                                               label,
                                               months,
                                               start,
                                               end,
                                               onChange,
                                               disabled = false,
                                               allowClearStart = true,
                                               clearStartLabel = tr("Clear start"),
                                           }: Props) {
    const inRange = React.useCallback(
        (m: MonthIso) => {
            if (!start && !end) return false;
            if (start && !end) return m === start;
            if (!start && end) return m === end;
            return (m >= (start as MonthIso)) && (m <= (end as MonthIso));
        },
        [start, end]
    );

    const isDisabled = React.useCallback(
        (m: MonthIso) => {
            if (disabled) return true;
            if (start && !end) return m < start;   // while picking end, grey-out months before start
            return false;                          // otherwise clickable
        },
        [disabled, start, end]
    );

    const handleClick = (m: MonthIso) => {
        if (!start && !end) {
            onChange(m, null);           // 1st click → pick start
            return;
        }
        if (start && !end) {
            // 2nd click: set end (or move start earlier)
            if (m >= start) onChange(start, m);
            else onChange(m, null);
            return;
        }
        // both set:
        if (m < start!) onChange(m, null);     // start new selection
        else onChange(start, m);               // adjust end
    };

    const showClearStart = allowClearStart && !!start;

    return (
        <Box>
            {label ? (
                <Box component="div" sx={{ mb: 1, fontWeight: 600, fontSize: 13 }}>
                    {label}
                </Box>
            ) : null}
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap"
                }}>
                {/* We don’t use the group value to allow contiguous highlighting */}
                <ToggleButtonGroup exclusive size="small" value={null} onChange={() => {}}     sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'repeat(3, 1fr)',
                        sm: 'repeat(6, 1fr)',
                    },
                    gap: 1,
                    width: '100%',
                }}>
                    {months.map((m) => {
                        const selected = inRange(m);
                        const disabledBtn = isDisabled(m);
                        return (
                            <ToggleButton
                                key={m}
                                value={m}
                                disabled={disabledBtn}
                                onClick={() => handleClick(m)}
                                sx={{
                                    ...(selected
                                        ? {
                                            bgcolor: 'primary.main',
                                            color: 'primary.contrastText',
                                            '&:hover': { bgcolor: 'primary.dark' },
                                        }
                                        : disabledBtn
                                            ? { opacity: 0.5 }
                                            : { opacity: 1 }),
                                    textTransform: 'none',
                                    minWidth: 84,
                                }}
                            >
                                {fmtMonth(m)}
                            </ToggleButton>
                        );
                    })}
                </ToggleButtonGroup>
            </Stack>
        </Box>
    );
}
