'use client';

import { translate as tr } from '@/i18n/translate';
import Link from 'next/link';
import { Box, Button, MenuItem, TextField, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import SyncIcon from '@mui/icons-material/Sync';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import { ENTRY_SYNC_HREF } from '../../../_data/dashboardSections';
import type { CardSort } from '../useYearlyBudgetYear';

type Props = {
    year: number;
    cardSort: CardSort;
    setCardSort: (sort: CardSort) => void;
    income: number;
    expense: number;
    net: number;
    formatMoney: (amount: number) => string;
    onBack: () => void;
    onAddEntry: () => void;
    onDeleteBudget: () => void;
    onFill: () => void;
    busy: boolean;
};

export default function YearlyBudgetYearHeader(props: Props) {
    return (
        <Box sx={{ minWidth: 0 }}>
            <Button
                color="inherit"
                startIcon={<ArrowBackIcon />}
                onClick={props.onBack}
                sx={{ px: 0, color: 'text.secondary', fontSize: '0.75rem', mb: 2 }}
            >
                {tr('Yearly budgets')}
            </Button>
            <Box
                sx={{
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    mb: 3,
                }}
            >
                <Box>
                    <Typography
                        component="h1"
                        sx={{
                            fontSize: { xs: '1.5rem', sm: '1.8rem' },
                            fontWeight: 750,
                            letterSpacing: '-0.035em',
                        }}
                    >
                        {tr('Yearly budget')} · {props.year}
                    </Typography>
                    <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', mt: 0.75 }}>
                        {tr('Plan annual amounts by category. Click an entry to edit its value.')}
                    </Typography>
                </Box>
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1,
                        flexWrap: 'wrap',
                        '& .MuiButton-root': { borderRadius: 2, minHeight: 40 },
                    }}
                >
                    <Button
                        variant="contained"
                        disableElevation
                        startIcon={<SyncIcon />}
                        onClick={props.onFill}
                        disabled={props.busy}
                    >
                        {tr('Fill from budget entries')}
                    </Button>
                    <Button
                        component={Link}
                        href={`${ENTRY_SYNC_HREF}?year=${props.year}`}
                        variant="outlined"
                        startIcon={<SyncAltIcon />}
                    >
                        {tr('Sync entry amounts')}
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={props.onAddEntry}
                        disabled={props.busy}
                    >
                        {tr('Add entry')}
                    </Button>
                </Box>
            </Box>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' },
                    gap: 1.5,
                    mb: 3,
                }}
            >
                {[
                    { label: tr('Income'), value: props.income, color: 'success.main' },
                    { label: tr('Expense'), value: props.expense, color: 'text.primary' },
                    {
                        label: tr('Net'),
                        value: props.net,
                        color: props.net < 0 ? 'error.main' : 'success.main',
                    },
                ].map((metric) => (
                    <Box
                        key={metric.label}
                        sx={{
                            p: 2,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 2,
                            bgcolor: 'background.paper',
                            minWidth: 0,
                        }}
                    >
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 0.75 }}>
                            {metric.label}
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: '1.4rem',
                                fontWeight: 700,
                                color: metric.color,
                                fontVariantNumeric: 'tabular-nums',
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {props.formatMoney(metric.value)}
                        </Typography>
                    </Box>
                ))}
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    mb: 2,
                }}
            >
                <TextField
                    select
                    size="small"
                    label={tr('Sort cards by:')}
                    value={props.cardSort}
                    onChange={(event) => props.setCardSort(event.target.value as CardSort)}
                    sx={{ width: 180 }}
                >
                    <MenuItem value="AZ">{tr('A–Z')}</MenuItem>
                    <MenuItem value="AMOUNT">{tr('Total')}</MenuItem>
                </TextField>
                <Button color="error" size="small" onClick={props.onDeleteBudget} disabled={props.busy}>
                    {tr('Delete yearly budget')}
                </Button>
            </Box>
        </Box>
    );
}
