'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import DemoGuideQuickRangeButton from '@/components/demo/DemoGuideQuickRangeButton';
import { useDemoFinancesTour } from '@/contexts/demo-finances-tour-context';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
} from '@mui/material';

const PRESETS = [
    { months: 1, get label() { return tr("1m"); } },
    { months: 3, get label() { return tr("3m"); } },
    { months: 6, get label() { return tr("6m"); } },
    { months: 9, get label() { return tr("9m"); } },
    { months: 12, get label() { return tr("12m"); } },
    { months: 18, get label() { return tr("18m"); } },
    { months: 24, get label() { return tr("2y"); } },
    { months: 36, get label() { return tr("3y"); } },
    { months: 60, get label() { return tr("5y"); } },
] as const;

const MIN_MONTHS = 1;
const MAX_MONTHS = 120;

type Props = {
    disabled?: boolean;
    onQuick: (months: number) => void;
    activeMonths?: number;
};

export default function QuickRangeBar({ disabled, onQuick, activeMonths }: Props) {
    const [open, setOpen] = React.useState(false);
    const { showLast6mGuide } = useDemoFinancesTour();

    return (
        <>
            <Stack
                direction="row"
                sx={{
                    gap: 1,
                    flexWrap: 'wrap',
                }}
            >
                {PRESETS.map(({ months, label }) => showLast6mGuide && months === 6 ? (
                    <DemoGuideQuickRangeButton
                        key={label}
                        showGuide
                        months={months}
                        onQuickPick={onQuick}
                        disabled={disabled}
                        variant={months === activeMonths ? 'contained' : 'outlined'}
                        aria-pressed={activeMonths === undefined ? undefined : months === activeMonths}
                    >
                        {label}
                    </DemoGuideQuickRangeButton>
                ) : (
                    <Button
                        key={label}
                        size="small"
                        variant={months === activeMonths ? 'contained' : 'outlined'}
                        aria-pressed={activeMonths === undefined ? undefined : months === activeMonths}
                        onClick={() => onQuick(months)}
                        disabled={disabled}
                    >
                        {label}
                    </Button>
                ))}
                <Button size="small" variant="outlined" onClick={() => setOpen(true)} disabled={disabled}>

                    {tr("Custom")}
                </Button>
            </Stack>
            <CustomMonthsDialog
                open={open}
                onClose={() => setOpen(false)}
                onApply={(months) => {
                    setOpen(false);
                    onQuick(months);
                }}
            />
        </>
    );
}

function CustomMonthsDialog({
    open,
    onClose,
    onApply,
}: {
    open: boolean;
    onClose: () => void;
    onApply: (months: number) => void;
}) {
    const [raw, setRaw] = React.useState('');

    React.useEffect(() => {
        if (open) setRaw('');
    }, [open]);

    const trimmed = raw.trim();
    const months = Number(trimmed);
    const valid = /^\d+$/.test(trimmed) && months >= MIN_MONTHS && months <= MAX_MONTHS;
    const showError = trimmed.length > 0 && !valid;

    const submit = () => {
        if (!valid) return;
        onApply(months);
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>{tr("Past months")}</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    margin="dense"
                    size="small"
                    label={tr("Months")}
                    value={raw}
                    onChange={(event) => setRaw(event.target.value)}
                    error={showError}
                    helperText={
                        showError
                            ? tr("Enter a whole number from {0} to {1}.", [MIN_MONTHS, MAX_MONTHS])
                            : tr("Full months ending at last month.")
                    }
                    fullWidth
                    slotProps={{
                        htmlInput: { inputMode: 'numeric', min: MIN_MONTHS, max: MAX_MONTHS },
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            submit();
                        }
                    }}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{tr("Cancel")}</Button>
                <Button variant="contained" onClick={submit} disabled={!valid}>

                    {tr("Apply")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
