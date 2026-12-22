'use client';

import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
    LinearProgress, MenuItem, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import toast from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { translate as tr } from '@/i18n/translate';
import type { FinancialBudgetEntryContextDto } from '@/lib/api/v1/finances/finances-types';
import { updateBudgetEntry } from '../../_api/budget-entries-api';
import { addYearlyBudgetLines, listYearlyBudgetHeaders, listYearlyBudgetLines, patchYearlyBudgetLine } from '../../_api/yearly-budget-api';
import BudgetAmountEditDialog from '../../_components/BudgetAmountEditDialog';
import ColorDot from '../../_components/ColorDot';
import FinancesSetupPage, { setupFontSx } from '../../_components/FinancesSetupPage';
import SetupListToolbar from '../../_components/SetupListToolbar';
import { invalidateFinancesContext } from '../../_helpers/invalidateFinancesContext';
import { useFinances } from '../../_hooks/useFinances';
import { useFinancesUi } from '../../_hooks/useFinancesUi';
import type { YearlyBudgetHeaderResponse, YearlyBudgetLineSummary } from '../../_types/yearly-budget-types';

const MODEL = 'model';
type Amount = { value: number; lineId?: string };
type AmountDestination = {
    entry: FinancialBudgetEntryContextDto;
    to: string;
    destination?: Amount;
};
type Transfer = AmountDestination & { from: string; source: Amount };
type Edit = AmountDestination & { destination: Amount; draft: string };
type CopyPlan = { changes: Transfer[]; visibleCount?: number };
type AmountWrite = { entryId: string; value: number; lineId?: string };

const budgetLabel = (year: string) => year === MODEL ? tr('Model value') : tr('Budget {0}', [year]);
const entryLabel = (entry: FinancialBudgetEntryContextDto) =>
    `${entry.subcategoryDisplayName} · ${entry.entryDisplayName}`;

function useBudgetLines(teamId: string, budget?: YearlyBudgetHeaderResponse) {
    return useQuery({
        queryKey: ['finances', 'yearly-budget-lines', teamId, budget?.id],
        queryFn: async ({ signal }) => {
            const lines = await listYearlyBudgetLines(budget!.fiscalYear, { signal });
            return new Map(lines.map((line) => [line.budgetEntryId, line]));
        },
        enabled: Boolean(budget),
        placeholderData: undefined,
        staleTime: 0,
        refetchOnMount: true,
    });
}

function getAmount(
    entry: FinancialBudgetEntryContextDto,
    selection: string,
    lines?: Map<string, YearlyBudgetLineSummary>,
): Amount | undefined {
    if (selection === MODEL) return { value: Number(entry.expectedAbsoluteAnnualAmount) };
    const line = lines?.get(entry.entryId);
    if (line) return { value: Number(line.amountPlanned), lineId: line.lineId };
}

function sameAmount(a?: Amount, b?: Amount) {
    return a?.value === b?.value && a?.lineId === b?.lineId;
}

function getTransfer(
    entry: FinancialBudgetEntryContextDto, from: string, to: string, source?: Amount, destination?: Amount,
): Transfer | undefined {
    if (source && Number.isFinite(source.value) && source.value >= 0 && source.value !== destination?.value) {
        return { entry, from, to, source, destination };
    }
}

async function writeAmounts(writes: AmountWrite[], budget?: YearlyBudgetHeaderResponse) {
    const additions = budget ? writes.filter((write) => !write.lineId) : [];
    const updates = budget ? writes.filter((write) => write.lineId) : writes;
    const requests = updates.map(({ entryId, value, lineId }) => ({
        entryIds: [entryId],
        save: () => budget && lineId
            ? patchYearlyBudgetLine(budget.id, lineId, value)
            : updateBudgetEntry(entryId, { expectedAnnualAmount: value }),
    }));
    if (budget && additions.length) {
        const entryIds = additions.map((write) => write.entryId);
        requests.push({
            entryIds,
            save: () => addYearlyBudgetLines(budget.id, {
                budgetEntryIds: entryIds,
                amountOverrides: Object.fromEntries(additions.map(({ entryId, value }) => [entryId, value])),
            }),
        });
    }
    const failures = new Map<string, unknown>();
    for (let start = 0; start < requests.length; start += 4) {
        await Promise.all(requests.slice(start, start + 4).map(async ({ entryIds, save }) => {
            try {
                await save();
            } catch (error) {
                for (const id of entryIds) failures.set(id, error);
            }
        }));
    }
    return failures;
}

const comparisonGrid = {
    display: 'grid',
    gridTemplateColumns: {
        xs: 'minmax(0, 1fr) 88px minmax(0, 1fr)',
        sm: 'minmax(0, 1.4fr) minmax(0, 1fr) 92px minmax(0, 1fr)',
    },
    gridTemplateAreas: {
        xs: '"entry entry entry" "left arrows right"',
        sm: '"entry left arrows right"',
    },
    gap: { xs: 0.75, sm: 2 },
    alignItems: 'center',
    px: { xs: 1.5, sm: 2 },
    py: 1.25,
};

export default function SyncBudgetEntriesPage() {
    const { activeTeamId, isLoaded } = useMeContext();
    const preferredYear = useSearchParams().get('year');

    return (
        <FinancesSetupPage
            title={tr('Sync entry amounts')}
            subtitle={tr('Click an annual amount to edit it, or use the arrows to copy it to either side.')}
        >
            {!isLoaded ? <LoadingSpinner centered /> : activeTeamId ? (
                <EntryComparison
                    key={`${activeTeamId}/${preferredYear ?? ''}`}
                    teamId={activeTeamId}
                    preferredYear={preferredYear}
                />
            ) : <Alert severity="info">{tr('No active team selected.')}</Alert>}
        </FinancesSetupPage>
    );
}

function EntryComparison({ teamId, preferredYear }: { teamId: string; preferredYear: string | null }) {
    const finances = useFinances();
    const { entries, categories } = finances;
    const { money, colorForCategory, colorForSubcategory, colorForEntryId } = useFinancesUi();
    const queryClient = useQueryClient();
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [onlyDifferences, setOnlyDifferences] = useState(false);
    const [leftChoice, setLeftChoice] = useState(MODEL);
    const [rightChoice, setRightChoice] = useState(preferredYear);
    const [copyPlan, setCopyPlan] = useState<CopyPlan | null>(null);
    const [edit, setEdit] = useState<Edit | null>(null);
    const [editError, setEditError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const inFlight = useRef(false);

    const headers = useQuery({
        queryKey: ['finances', 'yearly-budget-headers', teamId],
        queryFn: ({ signal }) => listYearlyBudgetHeaders({ signal }),
        placeholderData: undefined,
        refetchOnMount: 'always',
    });
    const budgets = [...(headers.data ?? [])].sort((a, b) => b.fiscalYear - a.fiscalYear);
    const byYear = new Map(budgets.map((budget) => [String(budget.fiscalYear), budget]));
    const left = byYear.has(leftChoice) ? leftChoice : MODEL;
    const right = rightChoice === MODEL || (rightChoice && byYear.has(rightChoice))
        ? rightChoice
        : String(budgets[0]?.fiscalYear ?? MODEL);
    const leftLines = useBudgetLines(teamId, byYear.get(left));
    const rightLines = useBudgetLines(teamId, byYear.get(right));
    const loading = headers.isFetching || finances.loadingContext || leftLines.isFetching || rightLines.isFetching;
    const loadError = finances.error || headers.error?.message || leftLines.error?.message || rightLines.error?.message;
    const canSave = !loading && !loadError && !saving;
    const canTransfer = canSave && left !== right;
    const draft = edit?.draft.trim() ?? '';
    const editedValue = Number(draft);
    const validEdit = /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(draft) && editedValue < 10_000_000_000;
    const matchingRows = entries
        .filter((entry) => (category === 'all' || entry.categoryId === category) &&
            `${entry.categoryDisplayName} ${entryLabel(entry)}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
        .sort((a, b) => a.categoryDisplayName.localeCompare(b.categoryDisplayName) ||
            a.subcategoryDisplayName.localeCompare(b.subcategoryDisplayName) ||
            a.entryDisplayName.localeCompare(b.entryDisplayName))
        .map((entry) => {
            const leftAmount = getAmount(entry, left, leftLines.data);
            const rightAmount = getAmount(entry, right, rightLines.data);
            return {
                entry, leftAmount, rightAmount,
                toLeft: getTransfer(entry, right, left, rightAmount, leftAmount),
                toRight: getTransfer(entry, left, right, leftAmount, rightAmount),
            };
        });
    const amountsReady = headers.isSuccess && !loadError &&
        (left === MODEL || leftLines.isSuccess) && (right === MODEL || rightLines.isSuccess);
    const rows = onlyDifferences
        ? matchingRows.filter((row) => amountsReady && left !== right && (row.toLeft || row.toRight))
        : matchingRows;
    const toLeft = rows.flatMap((row) => row.toLeft ? [row.toLeft] : []);
    const toRight = rows.flatMap((row) => row.toRight ? [row.toRight] : []);
    const transfer = copyPlan?.changes[0];
    const visibleCount = copyPlan?.visibleCount;
    const isBulk = visibleCount !== undefined;
    const additionCount = copyPlan?.changes.filter((change) => !change.destination).length ?? 0;

    function formatAmount(entry: FinancialBudgetEntryContextDto, amount?: Amount) {
        return amount ? money.format(amount.value, entry.currencyCode) : tr('No budget line');
    }

    async function saveChanges(changes: (Edit | Transfer)[]) {
        const first = changes[0];
        if (!first) return;
        const copying = 'from' in first;
        if (!(copying ? canTransfer : canSave && validEdit) || inFlight.current) return;
        const { to } = first;
        const budget = byYear.get(to);
        const destinationLines = to === left ? leftLines : rightLines;
        const stale = changes.some(({ entry, destination, ...change }) => {
            const currentEntry = finances.entryById[entry.entryId];
            return !currentEntry ||
                !sameAmount(destination, getAmount(currentEntry, to, destinationLines.data)) ||
                ('from' in change && !sameAmount(change.source, getAmount(currentEntry, change.from,
                    (change.from === left ? leftLines : rightLines).data)));
        });
        if (stale || (to !== left && to !== right) || (to !== MODEL && !budget)) {
            toast.error(tr('The amounts changed. Review them and try again.'));
            setCopyPlan(null);
            setEdit(null);
            return;
        }
        inFlight.current = true;
        setSaving(true);
        setEditError(null);
        const writes = changes.map((change) => ({
            entryId: change.entry.entryId,
            value: 'source' in change ? change.source.value : editedValue,
            lineId: change.destination?.lineId,
        }));
        try {
            const failures = await writeAmounts(writes, budget);
            if (budget) {
                const refreshed = await destinationLines.refetch();
                if (refreshed.isSuccess) {
                    for (const { entryId, value } of writes) {
                        if (!failures.has(entryId) && Number(refreshed.data?.get(entryId)?.amountPlanned) !== value) {
                            failures.set(entryId, new Error(tr('The destination amount changed. Review it and try again.')));
                        }
                    }
                }
            } else {
                await invalidateFinancesContext(queryClient, teamId);
            }
            if (isBulk) {
                if (failures.size) {
                    toast.error(tr('Updated {0} entries; {1} failed. Retry to update the remaining entries.',
                        [writes.length - failures.size, failures.size]));
                } else {
                    toast.success(tr('Copied {0} amounts to {1}.', [writes.length, budgetLabel(to)]));
                }
            } else if (failures.size) {
                throw failures.get(first.entry.entryId);
            } else {
                toast.success(copying ? tr('Copied to {0}.', [budgetLabel(to)]) : tr('Amount saved.'));
                setEdit(null);
            }
        } catch (error) {
            if (copying) {
                toast.error(error instanceof Error ? error.message : tr('Could not copy the amount.'));
            } else {
                setEditError(error instanceof Error ? error.message : tr('Failed to update amount'));
            }
        } finally {
            setCopyPlan(null);
            setSaving(false);
            inFlight.current = false;
        }
    }

    function renderSelector(side: 'left' | 'right', label: string, value: string, onChange: (choice: string) => void) {
        return (
            <TextField
                select fullWidth size="small" label={label} value={value}
                disabled={headers.isPending || saving}
                onChange={(event) => onChange(event.target.value)}
                slotProps={{
                    select: {
                        renderValue: () => value === MODEL ? budgetLabel(value) : (
                            <>
                                <Box component="span" sx={{ display: { sm: 'none' } }}>{value}</Box>
                                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{budgetLabel(value)}</Box>
                            </>
                        ),
                    },
                }}
                sx={{ gridArea: side, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            >
                <MenuItem value={MODEL}>{budgetLabel(MODEL)}</MenuItem>
                {budgets.map(({ fiscalYear }) => (
                    <MenuItem key={fiscalYear} value={String(fiscalYear)}>{budgetLabel(String(fiscalYear))}</MenuItem>
                ))}
            </TextField>
        );
    }

    return (
        <>
            <SetupListToolbar
                query={query} onQueryChange={setQuery}
                filter={category} onFilterChange={setCategory}
                filterLabel={tr('Category')}
                options={categories.map((item) => ({ value: item.categoryId, label: item.categoryDisplayName }))
                    .sort((a, b) => a.label.localeCompare(b.label))}
                count={rows.length} total={entries.length}
                extraFilter={{
                    control: (
                        <FormControlLabel
                            control={<Checkbox size="small" checked={onlyDifferences}
                                onChange={(_, checked) => setOnlyDifferences(checked)} />}
                            label={tr('Only differences')}
                            sx={{ m: 0 }}
                        />
                    ),
                    active: onlyDifferences,
                    clear: () => setOnlyDifferences(false),
                }}
            />
            <Stack spacing={1.5}>
                {loadError && (
                    <Alert severity="error" action={
                        <Button color="inherit" size="small" onClick={() => {
                            if (finances.error) void finances.refreshContext();
                            if (headers.isError) void headers.refetch();
                            if (leftLines.isError) void leftLines.refetch();
                            if (rightLines.isError && right !== left) void rightLines.refetch();
                        }}>{tr('Retry')}</Button>
                    }>{loadError}</Alert>
                )}
                {!headers.isPending && !headers.isError && budgets.length === 0 && (
                    <Alert severity="info">{tr('No yearly budgets available.')}</Alert>
                )}
                {left === right && budgets.length > 0 && (
                    <Alert severity="info">{tr('Choose different values to copy between sides.')}</Alert>
                )}
                <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <Box sx={{
                        ...comparisonGrid,
                        gridTemplateColumns: { ...comparisonGrid.gridTemplateColumns, xs: 'repeat(2, minmax(0, 1fr))' },
                        gridTemplateAreas: { ...comparisonGrid.gridTemplateAreas, xs: '"entry arrows" "left right"' },
                        bgcolor: 'action.hover', py: 2,
                    }}>
                        <Typography sx={{ gridArea: 'entry', fontWeight: 700 }}>{tr('Entries')}</Typography>
                        {renderSelector('left', tr('Left side'), left, setLeftChoice)}
                        {renderSelector('right', tr('Right side'), right, setRightChoice)}
                        <Stack sx={{ gridArea: 'arrows', alignItems: 'center', justifySelf: { xs: 'end', sm: 'center' } }}>
                            <Typography variant="caption" color="text.secondary">{tr('Copy visible')}</Typography>
                            <Stack direction="row">
                                {([
                                    [right, left, toLeft, ArrowBackIcon],
                                    [left, right, toRight, ArrowForwardIcon],
                                ] as const).map(([from, to, changes, Icon], index) => {
                                    const label = tr('Copy visible amounts from {0} to {1}', [budgetLabel(from), budgetLabel(to)]);
                                    return (
                                        <Tooltip key={index} title={label}>
                                            <span>
                                                <IconButton
                                                    aria-label={label} color="primary" size="small"
                                                    disabled={!canTransfer || changes.length === 0}
                                                    onClick={() => setCopyPlan({ changes, visibleCount: rows.length })}
                                                    sx={{ minWidth: 42, minHeight: 40 }}
                                                >
                                                    <Icon fontSize="small" />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                    );
                                })}
                            </Stack>
                        </Stack>
                    </Box>
                    <Box sx={{ position: 'relative' }}>
                        {loading && (
                            <LinearProgress aria-label={tr('Loading…')} sx={{ position: 'absolute', inset: '0 0 auto' }} />
                        )}
                    </Box>
                    {rows.length === 0 && !loading && !loadError && (
                        <Typography sx={{ p: 2, color: 'text.secondary' }}>
                            {onlyDifferences && matchingRows.length > 0
                                ? tr('No differing amounts found.')
                                : entries.length ? tr('No matching results.') : tr('No budget entries yet.')}
                        </Typography>
                    )}
                    {rows.map(({ entry, leftAmount, rightAmount, toLeft, toRight }) => {
                        return (
                            <Box key={entry.entryId} sx={{ ...comparisonGrid, borderTop: 1, borderColor: 'divider' }}>
                                <Box sx={{ gridArea: 'entry', minWidth: 0 }}>
                                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                                        <ColorDot color={entry.categoryEffectiveHexColor ?? colorForCategory(entry.categoryId)} size={9} />
                                        <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                                            {entry.categoryDisplayName}
                                        </Typography>
                                    </Stack>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1 }}>
                                        {([
                                            [entry.subcategoryDisplayName, entry.subcategoryEffectiveHexColor ??
                                                entry.subcategoryHexColor ?? colorForSubcategory(entry.subcategoryId)],
                                            [entry.entryDisplayName, colorForEntryId(entry.entryId)],
                                        ] as const).map(([name, color], index) => (
                                            <Stack key={index} direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
                                                <ColorDot color={color} size={9} />
                                                <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                                                    {name}
                                                </Typography>
                                            </Stack>
                                        ))}
                                    </Box>
                                </Box>
                                {([
                                    ['left', left, leftAmount, leftLines.isSuccess],
                                    ['right', right, rightAmount, rightLines.isSuccess],
                                ] as const).map(([side, selection, amount, budgetLoaded]) => {
                                    if (!amount) {
                                        return (
                                            <Typography key={side} variant="body2" color="text.secondary"
                                                sx={{ gridArea: side, textAlign: 'center' }}>
                                                {budgetLoaded ? tr('No budget line') : '—'}
                                            </Typography>
                                        );
                                    }
                                    const label = formatAmount(entry, amount);
                                    return (
                                        <Button
                                            key={side} size="small"
                                            aria-label={tr('Edit {0}', [`${label} · ${entryLabel(entry)} · ${budgetLabel(selection)}`])}
                                            disabled={!canSave}
                                            onClick={() => {
                                                setEditError(null);
                                                setEdit({ entry, to: selection, destination: amount, draft: String(amount.value) });
                                            }}
                                            sx={{
                                                gridArea: side, justifySelf: 'stretch', minWidth: 0, minHeight: 40,
                                                borderRadius: 2, px: 0.5, fontVariantNumeric: 'tabular-nums',
                                                fontWeight: 600, overflowWrap: 'anywhere',
                                            }}
                                        >
                                            {label}
                                        </Button>
                                    );
                                })}
                                <Stack direction="row" sx={{ gridArea: 'arrows', justifyContent: 'center' }}>
                                    {([
                                        [right, left, toLeft, ArrowBackIcon],
                                        [left, right, toRight, ArrowForwardIcon],
                                    ] as const).map(([from, to, change, Icon], index) => {
                                        const label = tr('Copy {0} from {1} to {2}', [entryLabel(entry), budgetLabel(from), budgetLabel(to)]);
                                        const disabled = !canTransfer || !change;
                                        return (
                                            <Tooltip key={index} title={disabled ? '' : label}>
                                                <span>
                                                    <IconButton
                                                        color="primary" aria-label={label} disabled={disabled}
                                                        onClick={() => change && setCopyPlan({ changes: [change] })}
                                                    >
                                                        <Icon fontSize="small" />
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        );
                                    })}
                                </Stack>
                            </Box>
                        );
                    })}
                </Paper>
            </Stack>
            <Dialog
                open={Boolean(copyPlan)}
                onClose={saving ? undefined : () => setCopyPlan(null)}
                onKeyDown={(event) => {
                    if (event.key !== 'Enter' || event.defaultPrevented || event.target instanceof HTMLButtonElement) {
                        return;
                    }
                    event.preventDefault();
                    if (!event.repeat && canTransfer && copyPlan) void saveChanges(copyPlan.changes);
                }}
                fullWidth maxWidth="xs" aria-labelledby="confirm-amount-copy"
            >
                <DialogTitle id="confirm-amount-copy" sx={setupFontSx}>
                    {isBulk ? tr('Copy visible amounts') : tr('Copy annual amount')}
                </DialogTitle>
                {copyPlan && transfer && (
                    <DialogContent sx={setupFontSx}>
                        {!isBulk && <Typography sx={{ fontWeight: 600 }}>{entryLabel(transfer.entry)}</Typography>}
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {budgetLabel(transfer.from)} → {budgetLabel(transfer.to)}
                        </Typography>
                        {isBulk ? (
                            <Stack spacing={0.75} sx={{ mt: 2 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {tr('This will copy amounts for {0} of {1} visible entries.',
                                        [copyPlan.changes.length, visibleCount])}
                                </Typography>
                                {copyPlan.changes.length < visibleCount && (
                                    <Typography variant="body2" color="text.secondary">
                                        {tr('Entries with matching amounts or no source amount are skipped.')}
                                    </Typography>
                                )}
                                {additionCount > 0 && (
                                    <Typography variant="body2" color="text.secondary">
                                        {tr('New entries in the destination budget: {0}', [additionCount])}
                                    </Typography>
                                )}
                            </Stack>
                        ) : (
                            <Stack spacing={0.75} sx={{ mt: 2 }}>
                                <Typography variant="body2">
                                    {tr('Current amount')} · {formatAmount(transfer.entry, transfer.destination)}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {tr('New amount')} · {formatAmount(transfer.entry, transfer.source)}
                                </Typography>
                                {!transfer.destination && (
                                    <Typography variant="body2" color="text.secondary">
                                        {tr('This will add the entry to the destination budget.')}
                                    </Typography>
                                )}
                            </Stack>
                        )}
                        {saving && <LinearProgress aria-label={tr('Saving…')} sx={{ mt: 2 }} />}
                    </DialogContent>
                )}
                <DialogActions sx={{ ...setupFontSx, p: 2 }}>
                    <Button color="inherit" onClick={() => setCopyPlan(null)} disabled={saving}>{tr('Cancel')}</Button>
                    <Button variant="contained" disableElevation aria-keyshortcuts="Enter"
                        onClick={() => copyPlan && void saveChanges(copyPlan.changes)} disabled={!canTransfer}>
                        {saving ? tr('Saving…') : isBulk ? tr('Copy amounts') : tr('Copy amount')}
                    </Button>
                </DialogActions>
            </Dialog>
            <BudgetAmountEditDialog
                open={Boolean(edit)}
                busy={saving}
                error={editError}
                entryName={edit ? `${entryLabel(edit.entry)} · ${budgetLabel(edit.to)}` : undefined}
                amount={edit?.draft ?? ''}
                onAmountChange={(draft) => setEdit((current) => current && { ...current, draft })}
                onClose={() => setEdit(null)}
                onSave={() => edit && void saveChanges([edit])}
                isValidAmount={canSave && validEdit}
                inputMode="text"
            />
        </>
    );
}
