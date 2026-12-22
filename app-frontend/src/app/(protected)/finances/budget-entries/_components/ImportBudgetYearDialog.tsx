'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    LinearProgress,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import type { FinancialBudgetEntryContextDto } from '@/lib/api/v1/finances/finances-types';
import { getYearlyBudgetTree, listYearlyBudgetHeaders } from '../../_api/yearly-budget-api';
import { updateBudgetEntry } from '../../_api/budget-entries-api';
import { invalidateFinancesContext } from '../../_helpers/invalidateFinancesContext';
import { setupFontSx } from '../../_components/FinancesSetupPage';
import {
    applyBudgetYearChanges,
    buildBudgetYearChanges,
    type BudgetYearChange,
} from '../_utils/budget-year-import';

export default function ImportBudgetYearDialog({
    open,
    teamId,
    entries,
    formatMoney,
    onClose,
    onUpdated,
}: {
    open: boolean;
    teamId: string;
    entries: FinancialBudgetEntryContextDto[];
    formatMoney: (amount: number, currency?: string) => string;
    onClose: () => void;
    onUpdated: (count: number, year: number) => void;
}) {
    const queryClient = useQueryClient();
    const entriesRef = useRef(entries);
    entriesRef.current = entries;
    const inFlight = useRef(false);
    const [years, setYears] = useState<number[]>([]);
    const [year, setYear] = useState('');
    const [loadingYears, setLoadingYears] = useState(false);
    const [loadingChanges, setLoadingChanges] = useState(false);
    const [changes, setChanges] = useState<BudgetYearChange[]>([]);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [skipped, setSkipped] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(0);
    const [total, setTotal] = useState(0);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        setYear('');
        setYears([]);
        setChanges([]);
        setSelected(new Set());
        setSkipped(0);
        setError(null);
        setLoadingYears(true);
        setLoadingChanges(false);
        listYearlyBudgetHeaders()
            .then((headers) => {
                if (!cancelled)
                    setYears([...new Set(headers.map((header) => header.fiscalYear))].sort((a, b) => b - a));
            })
            .catch((error: unknown) => {
                if (!cancelled)
                    setError(error instanceof Error ? error.message : tr('Failed to load budget years.'));
            })
            .finally(() => {
                if (!cancelled) setLoadingYears(false);
            });
        return () => {
            cancelled = true;
        };
    }, [open, teamId, retry]);

    useEffect(() => {
        if (!open || !year) {
            setLoadingChanges(false);
            return;
        }
        let cancelled = false;
        setLoadingChanges(true);
        setError(null);
        setChanges([]);
        setSelected(new Set());
        setSkipped(0);
        getYearlyBudgetTree(Number(year))
            .then((tree) => {
                if (cancelled) return;
                const plan = buildBudgetYearChanges(tree, entriesRef.current);
                setChanges(plan.changes);
                setSkipped(plan.skipped);
                setSelected(new Set(plan.changes.map((change) => change.entryId)));
            })
            .catch((error: unknown) => {
                if (!cancelled)
                    setError(
                        error instanceof Error ? error.message : tr('Failed to load budget year amounts.'),
                    );
            })
            .finally(() => {
                if (!cancelled) setLoadingChanges(false);
            });
        return () => {
            cancelled = true;
        };
    }, [open, year, teamId]);

    const selectedCount = changes.filter((change) => selected.has(change.entryId)).length;
    const loading = loadingYears || loadingChanges;
    const toggle = (entryId: string) =>
        setSelected((previous) => {
            const next = new Set(previous);
            if (next.has(entryId)) next.delete(entryId);
            else next.add(entryId);
            return next;
        });

    const apply = async () => {
        if (inFlight.current || loading || !year || !selectedCount) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        setProgress(0);
        setTotal(selectedCount);
        try {
            const { saved, failed } = await applyBudgetYearChanges(
                changes,
                selected,
                updateBudgetEntry,
                setProgress,
            );
            const savedIds = new Set(saved);
            setChanges((previous) => previous.filter((change) => !savedIds.has(change.entryId)));
            setSelected(new Set(failed));
            if (saved.length) {
                onUpdated(saved.length, Number(year));
                await invalidateFinancesContext(queryClient, teamId);
            }
            if (failed.length)
                setError(
                    tr('Updated {0} entries; {1} failed. Retry to update the remaining entries.', [
                        saved.length,
                        failed.length,
                    ]),
                );
            else onClose();
        } catch (error: unknown) {
            setError(
                error instanceof Error ? error.message : tr('Failed to update entries from budget year.'),
            );
        } finally {
            setBusy(false);
            inFlight.current = false;
        }
    };

    return (
        <Dialog
            open={open}
            onClose={busy ? undefined : onClose}
            fullWidth
            maxWidth="md"
            sx={setupFontSx}
            aria-labelledby="import-budget-year-title"
        >
            <DialogTitle id="import-budget-year-title">{tr('Set amounts from budget year')}</DialogTitle>
            <DialogContent>
                <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', mb: 2 }}>
                    {tr(
                        'Choose a year, review the annual amounts, and select which budget entries to update.',
                    )}
                </Typography>
                <TextField
                    select
                    fullWidth
                    size="small"
                    label={tr('Budget year')}
                    value={year}
                    disabled={busy || loadingYears || !years.length}
                    onChange={(event) => {
                        setYear(event.target.value);
                        setChanges([]);
                        setSelected(new Set());
                        setError(null);
                    }}
                >
                    {years.map((value) => (
                        <MenuItem key={value} value={String(value)}>
                            {value}
                        </MenuItem>
                    ))}
                </TextField>
                {loading && <LinearProgress sx={{ mt: 2 }} />}
                {!loadingYears && !years.length && !error && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        {tr('No yearly budgets available.')}
                    </Alert>
                )}
                {error && (
                    <Alert
                        severity="error"
                        sx={{ mt: 2 }}
                        action={
                            !busy && !changes.length ? (
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={() => setRetry((previous) => previous + 1)}
                                >
                                    {tr('Retry')}
                                </Button>
                            ) : undefined
                        }
                    >
                        {error}
                    </Alert>
                )}
                {year && !loading && !error && !changes.length && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        {tr('No different amounts found for this year.')}
                    </Alert>
                )}
                {skipped > 0 && !loading && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {tr(
                            '{0} yearly entries cannot be matched to a current budget entry or valid amount and will be skipped.',
                            [skipped],
                        )}
                    </Alert>
                )}
                {changes.length > 0 && (
                    <>
                        <Box
                            sx={{
                                mt: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 1,
                            }}
                        >
                            <FormControlLabel
                                label={tr('Select all')}
                                control={
                                    <Checkbox
                                        checked={selectedCount === changes.length}
                                        indeterminate={selectedCount > 0 && selectedCount < changes.length}
                                        slotProps={{
                                            input: {
                                                'aria-checked':
                                                    selectedCount > 0 && selectedCount < changes.length
                                                        ? 'mixed'
                                                        : selectedCount === changes.length,
                                            },
                                        }}
                                        disabled={busy}
                                        onChange={() =>
                                            setSelected(
                                                selectedCount === changes.length
                                                    ? new Set()
                                                    : new Set(changes.map((change) => change.entryId)),
                                            )
                                        }
                                    />
                                }
                            />
                            <Typography
                                aria-live="polite"
                                sx={{ fontSize: '0.8rem', color: 'text.secondary' }}
                            >
                                {tr('{0} of {1} selected', [selectedCount, changes.length])}
                            </Typography>
                        </Box>
                        <Box
                            component="table"
                            sx={{
                                width: '100%',
                                tableLayout: 'fixed',
                                display: { xs: 'block', sm: 'table' },
                                '& colgroup': { display: { xs: 'none', sm: 'table-column-group' } },
                                borderCollapse: 'collapse',
                                mt: 1,
                                '& thead': { display: { xs: 'none', sm: 'table-header-group' } },
                                '& tbody': { display: { xs: 'block', sm: 'table-row-group' } },
                                '& tbody tr': {
                                    display: { xs: 'grid', sm: 'table-row' },
                                    gridTemplateColumns: '32px minmax(0, 1fr) minmax(0, 1fr)',
                                    gap: 1,
                                    borderBottom: { xs: 1, sm: 0 },
                                    borderColor: 'divider',
                                    py: { xs: 1.5, sm: 0 },
                                },
                                '& th, & td': {
                                    py: { xs: 0, sm: 1.25 },
                                    px: { xs: 0, sm: 1 },
                                    borderBottom: { xs: 0, sm: 1 },
                                    borderColor: 'divider',
                                    verticalAlign: 'top',
                                    overflowWrap: 'anywhere',
                                },
                                '& th': {
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    bgcolor: 'action.hover',
                                    color: 'text.secondary',
                                },
                            }}
                        >
                            <colgroup>
                                <col style={{ width: 44 }} />
                                <col style={{ width: '44%' }} />
                                <col />
                                <col />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th scope="col" aria-label={tr('Selected')} />
                                    <th scope="col" align="left">
                                        {tr('Entry')}
                                    </th>
                                    <th scope="col" align="right">
                                        {tr('Current amount')}
                                    </th>
                                    <th scope="col" align="right">
                                        {tr('New amount')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {changes.map((change) => (
                                    <tr key={change.entryId}>
                                        <td>
                                            <Checkbox
                                                size="small"
                                                checked={selected.has(change.entryId)}
                                                disabled={busy}
                                                onChange={() => toggle(change.entryId)}
                                                slotProps={{
                                                    input: {
                                                        'aria-label': tr('Select {0}', [
                                                            `${change.categoryName} · ${change.subcategoryName} · ${change.entryName}`,
                                                        ]),
                                                    },
                                                }}
                                                sx={{ p: { xs: 0.5, sm: 0.25 } }}
                                            />
                                        </td>
                                        <Box component="td" sx={{ gridColumn: { xs: '2 / 4', sm: 'auto' } }}>
                                            <Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                                                {change.subcategoryName} · {change.entryName}
                                            </Typography>
                                            <Typography
                                                sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.5 }}
                                            >
                                                {change.categoryName}
                                            </Typography>
                                        </Box>
                                        <Box
                                            component="td"
                                            sx={{
                                                gridColumn: { xs: 2, sm: 'auto' },
                                                textAlign: { sm: 'right' },
                                            }}
                                        >
                                            <Typography
                                                sx={{
                                                    display: { xs: 'block', sm: 'none' },
                                                    fontSize: '0.65rem',
                                                    color: 'text.secondary',
                                                    mb: 0.25,
                                                }}
                                            >
                                                {tr('Current amount')}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    fontSize: '0.85rem',
                                                    color: 'text.secondary',
                                                    fontVariantNumeric: 'tabular-nums',
                                                }}
                                            >
                                                {formatMoney(change.currentAmount, change.currencyCode)}
                                            </Typography>
                                        </Box>
                                        <Box
                                            component="td"
                                            sx={{ gridColumn: { xs: 3, sm: 'auto' }, textAlign: 'right' }}
                                        >
                                            <Typography
                                                sx={{
                                                    display: { xs: 'block', sm: 'none' },
                                                    fontSize: '0.65rem',
                                                    color: 'text.secondary',
                                                    mb: 0.25,
                                                }}
                                            >
                                                {tr('New amount')}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    fontSize: '0.85rem',
                                                    fontWeight: 700,
                                                    fontVariantNumeric: 'tabular-nums',
                                                }}
                                            >
                                                {formatMoney(change.newAmount, change.currencyCode)}
                                            </Typography>
                                        </Box>
                                    </tr>
                                ))}
                            </tbody>
                        </Box>
                    </>
                )}
                {busy && (
                    <Box sx={{ mt: 2 }}>
                        <LinearProgress variant="determinate" value={total ? (progress / total) * 100 : 0} />
                        <Typography aria-live="polite" sx={{ fontSize: '0.8rem', mt: 1 }}>
                            {tr('Updating {0} of {1}…', [progress, total])}
                        </Typography>
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button color="inherit" onClick={onClose} disabled={busy}>
                    {tr('Cancel')}
                </Button>
                <Button
                    variant="contained"
                    onClick={() => void apply()}
                    disabled={busy || loading || !selectedCount}
                >
                    {busy ? tr('Saving…') : tr('Update selected ({0})', [selectedCount])}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
