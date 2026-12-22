'use client';

import { useId, useState } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Tooltip } from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import { formatDate } from '@/lib/ui/formatDateTime';

export type TreasuryGraphRange = { from: string; to: string };

type Props = {
    periods: string[];
    isYearly: boolean;
    range: TreasuryGraphRange | null;
    onChange: (range: TreasuryGraphRange | null) => void;
};

export default function TreasuryGraphRangeControl({ periods, isYearly, range, onChange }: Props) {
    const [draft, setDraft] = useState<TreasuryGraphRange | null>(null);
    const titleId = useId();
    const dialogId = useId();
    const title = isYearly ? tr("Year range") : tr("Date range");
    const formatPeriod = (period: string) => isYearly ? period : formatDate(period, { showDayOfWeek: false });
    const rangeLabel = range && (range.from === range.to
        ? formatPeriod(range.from)
        : `${formatPeriod(range.from)} – ${formatPeriod(range.to)}`);
    const fullRange = { from: periods[0], to: periods[periods.length - 1] };
    const validDraft = draft && periods.includes(draft.from) && periods.includes(draft.to) && draft.from <= draft.to;

    const applyRange = (next: TreasuryGraphRange | null) => {
        onChange(next);
        setDraft(null);
    };

    return (
        <>
            <Tooltip title={rangeLabel ? `${title} · ${rangeLabel}` : title}>
                <Button
                    size="small"
                    variant={range ? 'contained' : 'outlined'}
                    aria-label={rangeLabel ? `${title} · ${rangeLabel}` : title}
                    aria-haspopup="dialog"
                    aria-expanded={Boolean(draft)}
                    aria-controls={draft ? dialogId : undefined}
                    onClick={() => setDraft(range ?? fullRange)}
                    sx={{ minWidth: 0, gap: 0.75, px: { xs: 0.75, sm: 1.25 }, whiteSpace: 'nowrap' }}
                >
                    <CalendarMonthOutlinedIcon fontSize="small" />
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{rangeLabel || title}</Box>
                </Button>
            </Tooltip>
            <Dialog
                open={Boolean(draft)}
                onClose={() => setDraft(null)}
                aria-labelledby={titleId}
                slotProps={{ paper: { id: dialogId } }}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle id={titleId}>{title}</DialogTitle>
                <DialogContent>
                    <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label={tr("From")}
                            value={draft && periods.includes(draft.from) ? draft.from : ''}
                            onChange={(event) => {
                                const from = event.target.value;
                                setDraft((current) => current && { from, to: current.to < from ? from : current.to });
                            }}
                        >
                            {periods.map((period) => <MenuItem key={period} value={period}>{formatPeriod(period)}</MenuItem>)}
                        </TextField>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label={tr("To")}
                            value={draft && periods.includes(draft.to) ? draft.to : ''}
                            onChange={(event) => {
                                const to = event.target.value;
                                setDraft((current) => current && { from: current.from > to ? to : current.from, to });
                            }}
                        >
                            {periods.map((period) => <MenuItem key={period} value={period}>{formatPeriod(period)}</MenuItem>)}
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
                    <Button onClick={() => applyRange(null)}>{tr("Full range")}</Button>
                    <Button
                        variant="contained"
                        disabled={!validDraft}
                        onClick={() => {
                            if (validDraft) applyRange(draft.from === fullRange.from && draft.to === fullRange.to ? null : draft);
                        }}
                    >
                        {tr("Apply")}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
