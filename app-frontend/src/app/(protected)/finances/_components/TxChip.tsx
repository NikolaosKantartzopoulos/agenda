'use client';

import { translate as tr } from '@/i18n/translate';
import { Chip } from '@mui/material';

export default function TxChip({
    tx,
    txLabel,
    short = true,
}: {
    tx?: string | null;
    txLabel?: string | null;
    short?: boolean;
}) {
    const isIncome = tx === 'INCOME';
    const label = short
        ? isIncome ? tr("Income") : tr("Expense")
        : txLabel || (isIncome ? tr("Income") : tr("Expense"));
    return (
        <Chip
            data-small-text
            size="small"
            label={label}
            color={isIncome ? 'success' : 'default'}
            variant="outlined"
            sx={{ height: 22 }}
        />
    );
}
