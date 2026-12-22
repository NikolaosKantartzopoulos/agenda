'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert, Box, Button, Checkbox, Chip, FormControlLabel, MenuItem, Stack, TextField, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import LoadingSpinner from '@/components/LoadingSpinner';

import NumberBadge from '@/components/forms/NumberBadge';
import { useTypographyPreferences } from '@/lib/prefs/useTypographyPreferences';
import { useMeContext } from '@/contexts/me-context';
import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { useTxPaths } from '@/app/(protected)/finances/transactions/_hooks/useTxPaths';
import { useFillToVisualBottom } from '@/app/(protected)/finances/transactions/_hooks/useFillToVisualBottom';
import {
    noteButtonLabel,
    useRecentEntryNotes,
} from '@/app/(protected)/finances/transactions/_hooks/useRecentEntryNotes';
import type { TxPathsKind } from '@/app/(protected)/finances/_api/tx-paths-api';

const capitalizeFirst = (s: string) => (s.length > 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Docked mobile Add/Update control. Suggestion chips use the same box height. */
const MOBILE_SUBMIT_BUTTON_HEIGHT = 44;

/* Types */

export type TxInitial = {
    catId?: string | null;
    subId?: string | null;
    entryId?: string | null; // budgetEntryId
    amount?: string; // string to preserve user typing
    dateIso?: string; // YYYY-MM-DD
    note?: string;
};

export type TxSubmitPayload = {
    prototypeBudgetEntryId: string;
    amount: number;
    transactionDate: string; // YYYY-MM-DD
    note: string | null;
};

type Kind = TxPathsKind;

export type TxBulkChanges = Partial<Omit<TxSubmitPayload, 'note'>> & { note?: string };

type BulkOptions = {
    allowKindChange: boolean;
    onSubmit: (changes: TxBulkChanges, destinationKind?: Kind) => Promise<void>;
};

/* Component */

export default function TxForm({
    mode,
    kind: initialKind,
    bulk,
    initial,
    isDuplicate = false,
    onSubmit,
    submitLabel = tr("Save"),
    titleOverride,
}: {
    kind: Kind;
    initial?: TxInitial;
    isDuplicate?: boolean;
    submitLabel?: string;
    titleOverride?: string;
} & (
    | { mode: 'create' | 'update'; onSubmit: (payload: TxSubmitPayload) => Promise<void>; bulk?: never }
    | { mode: 'bulk'; onSubmit?: never; bulk: BulkOptions }
)) {
    const { activeTeamId } = useMeContext();
    const { textSize } = useTypographyPreferences();
    const preferredTextSize = Number(textSize);
    const {
        labelForEntry,
        colorForSubcategory,
        colorForUser,
        colorForCategory,
        categoryById,
        subcategoryById,
        entryById,
        hasContext,
    } = useFinancesUi();

    const [destinationKind, setDestinationKind] = React.useState(initialKind);
    const [changeEntry, setChangeEntry] = React.useState(false);
    const [changeNote, setChangeNote] = React.useState(false);
    const kind = bulk ? destinationKind : initialKind;
    const showEntryPickers = !bulk || changeEntry;
    const pathsKind = kind;
    const {
        data,
        isLoading: pathsLoading,
        error: pathsError,
    } = useTxPaths(activeTeamId, pathsKind);

    const [catId, setCatId] = React.useState<string | null>(initial?.catId ?? null);
    const [subId, setSubId] = React.useState<string | null>(initial?.subId ?? null);
    const [entryId, setEntryId] = React.useState<string | null>(initial?.entryId ?? null);

    const [amount, setAmount] = React.useState<string>(initial?.amount ?? '');
    const [dateIso, setDateIso] = React.useState<string>(
        initial?.dateIso ?? (bulk ? '' : new Date().toISOString().slice(0, 10)),
    );
    const [note, setNote] = React.useState<string>(initial?.note ?? '');

    const [submitting, setSubmitting] = React.useState(false);

    const detailsFormRef = React.useRef<HTMLFormElement>(null);
    const amountRef = React.useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    function readAmountNow(): string {
        const el = amountRef.current as HTMLInputElement | HTMLTextAreaElement | null;
        return el?.value ?? amount ?? '';
    }

    React.useEffect(() => {
        if (!initial) return;
        setCatId(initial.catId ?? null);
        setSubId(initial.subId ?? null);
        setEntryId(initial.entryId ?? null);
    }, [initial?.catId, initial?.subId, initial?.entryId]);

    const onFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (canSubmit) void handleSubmit();
    };

    React.useEffect(() => {
        if (!entryId || bulk) return;
        const el = amountRef.current;
        el?.focus();
        (el as HTMLInputElement | HTMLTextAreaElement)?.select?.();
    }, [entryId, bulk]);

    const categories = data?.categories ?? [];
    const subcats = React.useMemo(
        () => (catId ? (data?.subcategoriesByCategory?.[catId] ?? []) : []),
        [catId, data],
    );
    const entries = React.useMemo(
        () => (subId ? (data?.entriesBySubcategory?.[subId] ?? []) : []),
        [subId, data],
    );

    // Selected objects (fast lookups for labels)
    const selectedCategory = React.useMemo(
        () => (catId ? (categories.find((c) => c.id === catId) ?? null) : null),
        [catId, categories],
    );
    const selectedSubcategory = React.useMemo(
        () => (subId ? (subcats.find((s) => s.id === subId) ?? null) : null),
        [subId, subcats],
    );
    const selectedEntry = React.useMemo(
        () => (entryId ? (entries.find((e) => e.id === entryId) ?? null) : null),
        [entryId, entries],
    );

    const hasActiveSelection = Boolean(catId && subId && entryId);
    const contextHasActiveIds = Boolean(
        catId &&
        subId &&
        entryId &&
        categoryById[catId] &&
        subcategoryById[subId] &&
        entryById[entryId],
    );
    const canRenderWithoutPaths = hasActiveSelection && (contextHasActiveIds || Boolean(data));
    const needsPathsForPickers = !hasActiveSelection;
    const loading = showEntryPickers && pathsLoading && !canRenderWithoutPaths;
    const error =
        pathsError instanceof Error ? pathsError.message : pathsError ? String(pathsError) : null;

    const categoryLabel =
        selectedCategory?.displayName ??
        (catId ? categoryById[catId]?.categoryDisplayName : undefined) ??
        tr("Category");
    const subcategoryLabel =
        selectedSubcategory?.displayName ??
        (subId ? subcategoryById[subId]?.subcategoryDisplayName : undefined) ??
        tr("Subcategory");
    const entryUsername =
        selectedEntry?.username ??
        (entryId ? (entryById[entryId]?.budgetEntryTiedUserUsername ?? null) : null);
    const entryLabel = entryId
        ? selectedEntry
            ? labelForEntry({ username: selectedEntry.username ?? null })
            : (entryById[entryId]?.entryDisplayName ?? labelForEntry({ entryId }))
        : tr("Entry");
    const selectedPillTextFit = useSharedFitTextSize(
        [categoryLabel, subcategoryLabel, entryLabel],
        { minPx: 9, maxPx: preferredTextSize },
    );

    // auto-pick when only one option
    React.useEffect(() => {
        if (showEntryPickers && !initial?.catId && !catId && categories.length === 1) setCatId(categories[0].id);
    }, [showEntryPickers, initial?.catId, catId, categories]);
    React.useEffect(() => {
        if (catId && !initial?.subId && !subId && subcats.length === 1) setSubId(subcats[0].id);
    }, [catId, initial?.subId, subId, subcats]);
    React.useEffect(() => {
        if (subId && !initial?.entryId && !entryId && entries.length === 1)
            setEntryId(entries[0].id);
    }, [subId, initial?.entryId, entryId, entries]);

    const resetAmountOnPathChange = mode === 'create' && !isDuplicate;

    const onPickCategory = (id: string) => {
        setCatId(id);
        setSubId(null);
        setEntryId(null);
        if (resetAmountOnPathChange) setAmount('');
    };
    const onPickSubcategory = (id: string) => {
        setSubId(id);
        setEntryId(null);
        if (resetAmountOnPathChange) setAmount('');
    };
    const onPickEntry = (id: string) => setEntryId(id);

    const clearFrom = (level: 1 | 2 | 3) => {
        if (level === 1) {
            setCatId(null);
            setSubId(null);
            setEntryId(null);
        } else if (level === 2) {
            setSubId(null);
            setEntryId(null);
        } else {
            setEntryId(null);
        }
        if (resetAmountOnPathChange) setAmount('');
    };

    function canSubmitWith(rawAmount: string) {
        const amountNumber = Number(rawAmount.replace(',', '.'));
        const hasAmount = rawAmount.trim() !== '';
        if (!activeTeamId || (hasAmount && (!Number.isFinite(amountNumber) || amountNumber <= 0))) return false;
        if (!bulk) return hasActiveSelection && hasAmount;
        if (changeEntry && !hasActiveSelection) return false;
        return changeEntry || hasAmount || Boolean(dateIso) || changeNote;
    }

    const canSubmit = canSubmitWith(amount);

    const handleSubmit = async (noteOverride?: string) => {
        // Read the DOM value to avoid losing the first character when submitting.
        const rawAmount = readAmountNow();
        if (submitting || !canSubmitWith(rawAmount)) return;
        if (bulk && !detailsFormRef.current?.reportValidity()) return;

        const amountNumber = Number(rawAmount.replace(',', '.'));
        const noteValue = (noteOverride ?? note).trim();
        setSubmitting(true);
        try {
            if (bulk) {
                await bulk.onSubmit({
                    ...(changeEntry && entryId ? { prototypeBudgetEntryId: entryId } : {}),
                    ...(rawAmount.trim() ? { amount: amountNumber } : {}),
                    ...(dateIso ? { transactionDate: dateIso } : {}),
                    ...(changeNote ? { note: noteValue } : {}),
                }, changeEntry ? kind : undefined);
            } else if (onSubmit && entryId) {
                await onSubmit({
                    prototypeBudgetEntryId: entryId,
                    amount: amountNumber,
                    transactionDate: dateIso,
                    note: noteValue || null,
                });
            }
        } finally {
            setSubmitting(false);
        }
    };

    const onPickNote = (value: string) => {
        const next = capitalizeFirst(value);
        setNote(next);
        if (isDuplicate || bulk) return;
        const amtNum = Number(readAmountNow().replace(',', '.'));
        if (Number.isFinite(amtNum) && amtNum > 0) {
            void handleSubmit(next);
            return;
        }
        amountRef.current?.focus();
    };

    const trySubmit = () => {
        const fresh = readAmountNow();
        if (!submitting && fresh !== amount) setAmount(fresh);
        void handleSubmit();
    };

    const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
        if (e.key !== 'Enter' || (!e.metaKey && !e.ctrlKey)) return;
        e.preventDefault();
        trySubmit();
    };

    const kindNice = kind === 'one-off' ? tr("One-off") : kind === 'per-year' ? tr("Per-year") : tr("Ongoing");
    const title =
        titleOverride ??
        (mode === 'create' ? tr("Add {0} Transaction", [kindNice]) : tr("Update {0} Transaction", [kindNice]));

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true });
    const dockAdd = !bulk && isMobile && Boolean(entryId);
    const recentNotes = useRecentEntryNotes(activeTeamId, kind, bulk ? null : entryId);
    const { ref: formRootRef, height: formHeight } = useFillToVisualBottom(
        dockAdd,
        recentNotes.length,
    );
    const addLabel = submitting ? `${submitLabel}…` : submitLabel;

    if (!activeTeamId) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: 'auto',
                    p: 2,
                }}
            >
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }
    if (!bulk && loading) {
        return <LoadingSpinner centered />;
    }
    if (!bulk && error && (needsPathsForPickers || !hasContext)) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: 'auto',
                    p: 2,
                }}
            >
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            </Box>
        );
    }

    /* Pills Header */
    const PILL_H = { xs: 30, sm: 34, md: 38 }; // consistent visual height for each cell
    const pillLabelSx = {
        width: '100%',
        minWidth: 0,
        overflow: 'visible',
        px: { xs: 0.5, sm: 0.75 },
    };
    const selectedPillSx = {
        width: '100%',
        height: PILL_H,
        justifyContent: 'flex-start',
        position: 'relative',
        overflow: 'visible',
        '& .MuiChip-label': pillLabelSx,
    };
    const submitReady = canSubmit && !submitting;
    const submitReadySx = submitReady
        ? {
              animation: 'submitReady 1.6s ease-in-out infinite',
              '@keyframes submitReady': {
                  '0%, 100%': { transform: 'scale(1)' },
                  '50%': { transform: 'scale(1.045)' },
              },
          }
        : {};
    const pickerButtonSx = {
        textTransform: 'none',
        flex: { xs: '1 0 44%', sm: '1 0 200px' },
        maxWidth: { xs: '100%', sm: 260 },
        justifyContent: 'flex-start',
        py: { xs: 0.5, sm: 1 },
        px: { xs: 0.75, sm: 1 },
        minHeight: { xs: 30, sm: 36 },
        borderRadius: 999,
        fontSize: { xs: '0.78rem', sm: '0.875rem' },
    };

    return (
        <Box
            ref={formRootRef}
            sx={{
                maxWidth: 900,
                mx: 'auto',
                p: 0.5,
                pb: dockAdd ? 0 : 0.5,
                display: 'grid',
                gridTemplateColumns: '1fr',
                rowGap: { xs: 1.25, sm: 1.5 },
                ...(dockAdd && formHeight != null
                    ? {
                          height: `${formHeight}px`,
                          overflow: 'hidden',
                          gridTemplateRows: 'auto minmax(0, 1fr)',
                      }
                    : {}),
            }}
        >
            {/*<Typography variant="body1" fontWeight={700}>{title}</Typography>*/}
            {bulk && (
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    useFlexGap
                    sx={{ alignItems: { sm: 'center' } }}
                >
                    <FormControlLabel
                        label={tr("Change budget entry")}
                        control={
                            <Checkbox
                                checked={changeEntry}
                                disabled={submitting}
                                onChange={(_, checked) => {
                                    setChangeEntry(checked);
                                    if (!checked) clearFrom(1);
                                }}
                            />
                        }
                    />
                    {changeEntry && bulk.allowKindChange && (
                        <TextField
                            select
                            size="small"
                            label={tr("Destination frequency")}
                            value={kind}
                            disabled={submitting}
                            onChange={(event) => {
                                clearFrom(1);
                                setDestinationKind(event.target.value as Kind);
                            }}
                            sx={{ minWidth: 160 }}
                        >
                            <MenuItem value="ongoing">{tr("Ongoing")}</MenuItem>
                            <MenuItem value="per-year">{tr("Per-year")}</MenuItem>
                            <MenuItem value="one-off">{tr("One-off")}</MenuItem>
                        </TextField>
                    )}
                </Stack>
            )}
            {bulk && changeEntry && loading && <LoadingSpinner centered />}
            {bulk && changeEntry && error && <Alert severity="error">{error}</Alert>}
            {/* Selection pills */}
            <Box
                sx={{
                    display: showEntryPickers ? 'grid' : 'none',
                    gap: { xs: 0.5, sm: 1 },
                    alignItems: 'stretch',
                    gridTemplateColumns: {
                        xs: dockAdd || bulk ? 'repeat(3, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))',
                    },
                    gridTemplateAreas: {
                        xs: dockAdd || bulk ? `"cat sub entry"` : `"cat sub entry add"`,
                    },
                }}
            >
                {/* Category pill */}
                <Box sx={{ gridArea: 'cat', display: 'flex' }}>
                    <Chip
                        label={
                            <SelectedPillLabel
                                n={1}
                                color={catId ? colorForCategory(catId) : undefined}
                                dimIfEmpty={!catId}
                                text={categoryLabel}
                                fit={selectedPillTextFit}
                                fitIndex={0}
                            />
                        }
                        variant="outlined"
                        color={catId ? 'primary' : 'default'}
                        onClick={catId ? () => clearFrom(1) : undefined}
                        disabled={submitting}
                        sx={selectedPillSx}
                    />
                </Box>

                {/* Subcategory pill */}
                <Box sx={{ gridArea: 'sub', display: 'flex' }}>
                    <Chip
                        label={
                            <SelectedPillLabel
                                n={2}
                                color={subId ? colorForSubcategory(subId) : undefined}
                                dimIfEmpty={!subId}
                                text={subcategoryLabel}
                                fit={selectedPillTextFit}
                                fitIndex={1}
                            />
                        }
                        variant="outlined"
                        color={subId ? 'primary' : 'default'}
                        onClick={subId ? () => clearFrom(2) : undefined}
                        disabled={submitting}
                        sx={selectedPillSx}
                    />
                </Box>

                {/* Entry pill */}
                <Box sx={{ gridArea: 'entry', display: 'flex' }}>
                    <Chip
                        label={
                            <SelectedPillLabel
                                n={3}
                                color={entryId ? colorForUser(entryUsername) : undefined}
                                dimIfEmpty={!entryId}
                                text={entryLabel}
                                fit={selectedPillTextFit}
                                fitIndex={2}
                            />
                        }
                        variant="outlined"
                        color={entryId ? 'primary' : 'default'}
                        onClick={entryId ? () => clearFrom(3) : undefined}
                        disabled={submitting}
                        sx={selectedPillSx}
                    />
                </Box>

                {/* Add button — pill row on desktop; docked under notes on mobile */}
                <Box sx={{ gridArea: 'add', display: dockAdd || bulk ? 'none' : 'flex' }}>
                    <Button
                        onClick={trySubmit}
                        disabled={!canSubmit || submitting}
                        variant="contained"
                        color={submitReady ? 'success' : 'primary'}
                        sx={{
                            width: '100%',
                            height: PILL_H,
                            textTransform: 'none',
                            fontWeight: 700,
                            minWidth: 0,
                            px: { xs: 0.5, sm: 1 },
                            fontSize: { xs: '0.7rem', sm: '0.8125rem', md: '0.875rem' },
                            whiteSpace: 'nowrap',
                            ...submitReadySx,
                        }}
                    >
                        {addLabel}
                    </Button>
                </Box>
            </Box>
            {/* Step 1: Category */}
            {showEntryPickers && !loading && !catId && (
                <Section title={tr("Choose Category")}>
                    <ButtonRow>
                        {categories.map((c) => {
                            const col = colorForCategory(c.id);
                            const bg = col
                                ? `color-mix(in srgb, ${col} 12%, transparent)`
                                : undefined;
                            const bgHover = col
                                ? `color-mix(in srgb, ${col} 18%, transparent)`
                                : undefined;
                            return (
                                <Button
                                    key={c.id}
                                    variant={c.id === catId ? 'contained' : 'outlined'}
                                    onClick={() => onPickCategory(c.id)}
                                    disabled={submitting}
                                    sx={{
                                        ...pickerButtonSx,
                                        background: bg,
                                        '&:hover': { background: bgHover },
                                    }}
                                >
                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: 'center',
                                            gap: { xs: 0.5, sm: 1 },
                                            width: '100%',
                                        }}
                                    >
                                        <FitText text={c.displayName} minPx={11} maxPx={preferredTextSize} />
                                    </Stack>
                                </Button>
                            );
                        })}
                        {categories.length === 0 && (
                            <Typography variant="body2" sx={{ opacity: 0.7 }}>

                                {tr("No categories available.")}
                            </Typography>
                        )}
                    </ButtonRow>
                </Section>
            )}
            {/* Step 2: Subcategory */}
            {showEntryPickers && catId && !subId && (
                <ButtonRow>
                    {subcats.map((s) => {
                        const col = colorForSubcategory(s.id);
                        const bg = col ? `color-mix(in srgb, ${col} 12%, transparent)` : undefined;
                        const bgHover = col
                            ? `color-mix(in srgb, ${col} 18%, transparent)`
                            : undefined;
                        return (
                            <Button
                                key={s.id}
                                variant={s.id === subId ? 'contained' : 'outlined'}
                                onClick={() => onPickSubcategory(s.id)}
                                disabled={submitting}
                                sx={{
                                    ...pickerButtonSx,
                                    background: bg,
                                    '&:hover': { background: bgHover },
                                }}
                            >
                                <Stack
                                    direction="row"
                                    sx={{
                                        alignItems: 'center',
                                        gap: { xs: 0.5, sm: 1 },
                                        width: '100%',
                                    }}
                                >
                                    <FitText text={s.displayName} minPx={11} maxPx={preferredTextSize} />
                                </Stack>
                            </Button>
                        );
                    })}
                    {subcats.length === 0 && (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>

                            {tr("No {0} entries in these subcategories.", [tr(pathsKind === 'per-year' ? 'per-year' : 'ongoing')])}
                        </Typography>
                    )}
                </ButtonRow>
            )}
            {/* Step 3: Entry */}
            {showEntryPickers && subId && !entryId && (
                <ButtonRow>
                    {entries.map((e) => {
                        const label = labelForEntry({ username: e.username });
                        const col = colorForUser(e.username ?? null);
                        const bg = col ? `color-mix(in srgb, ${col} 12%, transparent)` : undefined;
                        const bgHover = col
                            ? `color-mix(in srgb, ${col} 18%, transparent)`
                            : undefined;
                        return (
                            <Button
                                key={e.id}
                                variant={e.id === entryId ? 'contained' : 'outlined'}
                                onClick={() => onPickEntry(e.id)}
                                disabled={submitting}
                                sx={{
                                    ...pickerButtonSx,
                                    background: bg,
                                    '&:hover': { background: bgHover },
                                }}
                            >
                                <Stack
                                    direction="row"
                                    sx={{
                                        alignItems: 'center',
                                        gap: { xs: 0.5, sm: 1 },
                                        width: '100%',
                                    }}
                                >
                                    <FitText text={label} minPx={11} maxPx={preferredTextSize} />
                                </Stack>
                            </Button>
                        );
                    })}
                    {entries.length === 0 && (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>

                            {tr("No {0} entries in this subcategory.", [tr(pathsKind === 'per-year' ? 'per-year' : 'ongoing')])}
                        </Typography>
                    )}
                </ButtonRow>
            )}
            {/* Step 4: Amount & Details */}
            {(bulk || entryId) && (
                <Box
                    sx={
                        dockAdd
                            ? {
                                  minHeight: 0,
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  overflow: 'hidden',
                              }
                            : { mb: 2 }
                    }
                >
                    <Box
                        component="form"
                        ref={detailsFormRef}
                        noValidate
                        onSubmit={onFormSubmit}
                        onKeyDown={handleFormKeyDown}
                        sx={
                            dockAdd
                                ? {
                                      flex: 1,
                                      minHeight: 0,
                                      height: '100%',
                                      display: 'flex',
                                      flexDirection: 'column',
                                  }
                                : undefined
                        }
                    >
                        <Box
                            sx={{
                                display: 'grid',
                                columnGap: 1,
                                rowGap: { xs: 1.25, sm: 1.5 },
                                width: '100%',
                                gridTemplateColumns: '1fr 1fr',
                                gridTemplateAreas: `
                                    "date amount"
                                    ${bulk ? '"changeNote changeNote"' : ''}
                                    "notes notes"
                                `,
                                ...(dockAdd
                                    ? {
                                          flex: 1,
                                          minHeight: 0,
                                          pt: 1.5,
                                          gridTemplateRows: 'auto minmax(0, 1fr)',
                                      }
                                    : {}),
                            }}
                        >
                            <TextField
                                inputRef={amountRef}
                                label="€"
                                type="text"
                                value={amount}
                                onChange={(
                                    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
                                ) => setAmount(e.target.value)}
                                autoFocus={!bulk && !!entryId}
                                disabled={submitting}
                                size="small"
                                sx={{ gridArea: 'amount', minWidth: 0 }}
                                slotProps={{
                                    htmlInput: { inputMode: 'decimal' },
                                }}
                            />

                            {bulk && (
                                <FormControlLabel
                                    sx={{ gridArea: 'changeNote' }}
                                    label={tr("Change notes")}
                                    control={
                                        <Checkbox
                                            checked={changeNote}
                                            disabled={submitting}
                                            onChange={(_, checked) => setChangeNote(checked)}
                                        />
                                    }
                                />
                            )}
                            <TextField
                                placeholder={tr("Σημειώσεις")}
                                value={note}
                                slotProps={{
                                    htmlInput: { 'aria-label': tr("Σημειώσεις") },
                                }}
                                onChange={(
                                    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
                                ) => setNote(capitalizeFirst(e.target.value))}
                                disabled={submitting || (Boolean(bulk) && !changeNote)}
                                multiline
                                minRows={dockAdd ? 1 : bulk ? 3 : 10}
                                helperText={bulk ? tr("Leave notes blank to clear them.") : undefined}
                                maxRows={dockAdd ? undefined : 12}
                                sx={{
                                    gridArea: 'notes',
                                    display: bulk && !changeNote ? 'none' : undefined,
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        alignItems: 'flex-start',
                                    },
                                    '& textarea': dockAdd
                                        ? {
                                              height: '100% !important',
                                              overflow: 'auto !important',
                                              resize: 'none',
                                          }
                                        : {
                                              minHeight: bulk ? undefined : { xs: 'min(160px, 28dvh)', sm: 220 },
                                              maxHeight: { xs: '32dvh', sm: 300 },
                                              overflow: 'auto !important',
                                          },
                                    ...(dockAdd
                                        ? {
                                              height: '100%',
                                              minHeight: 0,
                                              '& .MuiInputBase-root': {
                                                  height: '100%',
                                                  alignItems: 'flex-start',
                                              },
                                          }
                                        : {}),
                                }}
                            />

                            <DateTimeField
                                label={tr("Date")}
                                type="date"
                                value={dateIso}
                                onValueChange={setDateIso}
                                disabled={submitting}
                                size="small"
                                sx={{ gridArea: 'date', minWidth: 0 }}
                            />
                        </Box>

                        <input type="submit" hidden />

                        <NoteSuggestionRow
                            notes={recentNotes}
                            disabled={submitting}
                            ready={submitReady && !isDuplicate}
                            onPick={onPickNote}
                            buttonHeight={dockAdd ? MOBILE_SUBMIT_BUTTON_HEIGHT : undefined}
                        />

                        {bulk && (
                            <Button
                                type="submit"
                                disabled={!canSubmit || submitting}
                                variant="contained"
                                sx={{ mt: 2 }}
                            >
                                {addLabel}
                            </Button>
                        )}
                        {dockAdd && (
                            <Button
                                type="button"
                                onClick={trySubmit}
                                disabled={!canSubmit || submitting}
                                variant="contained"
                                color={submitReady ? 'success' : 'primary'}
                                sx={{
                                    flexShrink: 0,
                                    mt: 1,
                                    mb: 1,
                                    boxSizing: 'border-box',
                                    height: MOBILE_SUBMIT_BUTTON_HEIGHT,
                                    minHeight: MOBILE_SUBMIT_BUTTON_HEIGHT,
                                    maxHeight: MOBILE_SUBMIT_BUTTON_HEIGHT,
                                    py: 0,
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                    ...submitReadySx,
                                }}
                            >
                                {addLabel}
                            </Button>
                        )}
                    </Box>
                </Box>
            )}
        </Box>
    );
}

/* UI bits */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Box sx={{ mb: 2 }}>
            <Stack
                direction="row"
                sx={{
                    gap: 1,
                    alignItems: 'center',
                    mb: 1,
                }}
            >
                <Typography variant="subtitle2">{title}</Typography>
            </Stack>
            {children}
        </Box>
    );
}

function NoteSuggestionRow({
    notes,
    disabled,
    ready,
    onPick,
    buttonHeight,
}: {
    notes: string[];
    disabled: boolean;
    ready: boolean;
    onPick: (note: string) => void;
    buttonHeight?: number;
}) {
    const buttons = notes
        .map((note) => ({ note, label: noteButtonLabel(note) }))
        .filter((item) => item.label);
    if (buttons.length === 0) return null;

    return (
        <Box
            sx={{
                flexShrink: 0,
                display: 'flex',
                flexWrap: 'nowrap',
                gap: 0.75,
                mt: 1,
                px: 0.5,
                py: 0.25,
                overflowX: 'auto',
                overflowY: 'hidden',
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                '&::-webkit-scrollbar': { display: 'none' },
            }}
        >
            {buttons.map(({ note, label }) => (
                <Button
                    key={note}
                    type="button"
                    size={buttonHeight ? 'medium' : 'small'}
                    variant="outlined"
                    color={ready ? 'success' : 'primary'}
                    disabled={disabled}
                    title={note}
                    aria-label={note}
                    onClick={() => onPick(note)}
                    sx={{
                        flex: '0 0 auto',
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                        ...(buttonHeight
                            ? {
                                  boxSizing: 'border-box',
                                  height: buttonHeight,
                                  minHeight: buttonHeight,
                                  maxHeight: buttonHeight,
                                  py: 0,
                              }
                            : {}),
                        ...(ready
                            ? {
                                  animation: 'noteReady 1.8s ease-in-out infinite',
                                  '@keyframes noteReady': {
                                      '0%, 100%': { transform: 'scale(1)' },
                                      '50%': { transform: 'scale(1.02)' },
                                  },
                              }
                            : {}),
                    }}
                >
                    {label}
                </Button>
            ))}
        </Box>
    );
}

function ButtonRow({ children }: { children: React.ReactNode }) {
    return (
        <Stack
            direction="row"
            sx={{
                gap: { xs: 0.5, sm: 1 },
                flexWrap: 'wrap',
                alignItems: 'center',
            }}
        >
            {children}
        </Stack>
    );
}

function SelectedPillLabel({
    n,
    color,
    dimIfEmpty,
    text,
    fit,
    fitIndex,
}: {
    n: number;
    color?: string | null;
    dimIfEmpty: boolean;
    text: string;
    fit: SharedFitText;
    fitIndex: number;
}) {
    return (
        <Box sx={{ width: '100%', minWidth: 0 }}>
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    transform: 'translate(-35%, -35%)',
                    zIndex: 1,
                    pointerEvents: 'none',
                }}
            >
                <NumberBadge n={n} color={color} dimIfEmpty={dimIfEmpty} size="sm" />
            </Box>
            <Box sx={{ pl: { xs: 1, sm: 1.25 }, minWidth: 0 }}>
                <SharedFitText text={text} fit={fit} fitIndex={fitIndex} />
            </Box>
        </Box>
    );
}

type SharedFitText = {
    fontSize: number;
    register: (index: number) => (node: HTMLSpanElement | null) => void;
};

function useSharedFitTextSize(
    texts: string[],
    { minPx, maxPx }: { minPx: number; maxPx: number },
): SharedFitText {
    const elementsRef = React.useRef<Array<HTMLSpanElement | null>>([]);
    const [fontSize, setFontSize] = React.useState(maxPx);
    const textsKey = texts.join('\u0000');

    const register = React.useCallback(
        (index: number) => (node: HTMLSpanElement | null) => {
            elementsRef.current[index] = node;
        },
        [],
    );

    React.useLayoutEffect(() => {
        const elements = elementsRef.current.slice(0, texts.length);
        if (elements.some((el) => !el)) return;

        const fit = () => {
            const liveElements = elementsRef.current.slice(0, texts.length);
            if (liveElements.some((el) => !el || el.clientWidth <= 0)) return;

            const minimumFontSize = Math.min(minPx, maxPx);
            let low = minimumFontSize;
            let high = maxPx;
            let best = minimumFontSize;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);

                for (const el of liveElements) {
                    if (el) el.style.fontSize = `${mid}px`;
                }

                const fits = liveElements.every((el) => el && el.scrollWidth <= el.clientWidth);

                if (fits) {
                    best = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            for (const el of liveElements) {
                if (el) el.style.fontSize = '';
            }
            setFontSize(best);
        };

        fit();

        const observer = new ResizeObserver(fit);
        for (const el of elements) {
            if (!el) continue;
            observer.observe(el);
            if (el.parentElement) observer.observe(el.parentElement);
        }

        return () => observer.disconnect();
    }, [texts.length, textsKey, minPx, maxPx]);

    return React.useMemo(() => ({ fontSize, register }), [fontSize, register]);
}

function SharedFitText({
    text,
    fit,
    fitIndex,
}: {
    text: string;
    fit: SharedFitText;
    fitIndex: number;
}) {
    return (
        <Box
            ref={fit.register(fitIndex)}
            component="span"
            data-fit-text
            title={text}
            sx={{
                display: 'block',
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: `${fit.fontSize}px`,
                lineHeight: 1.1,
            }}
        >
            {text}
        </Box>
    );
}

function FitText({
    text,
    minPx,
    maxPx,
}: {
    text: string;
    minPx: number;
    maxPx: number;
}) {
    const ref = React.useRef<HTMLSpanElement | null>(null);
    const [fontSize, setFontSize] = React.useState(maxPx);

    React.useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        const fit = () => {
            const available = el.clientWidth;
            if (available <= 0) return;

            const minimumFontSize = Math.min(minPx, maxPx);
            let low = minimumFontSize;
            let high = maxPx;
            let best = minimumFontSize;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                el.style.fontSize = `${mid}px`;

                if (el.scrollWidth <= available) {
                    best = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            el.style.fontSize = '';
            setFontSize(best);
        };

        fit();

        const observer = new ResizeObserver(fit);
        observer.observe(el);
        if (el.parentElement) observer.observe(el.parentElement);

        return () => observer.disconnect();
    }, [text, minPx, maxPx]);

    return (
        <Box
            ref={ref}
            component="span"
            data-fit-text
            title={text}
            sx={{
                flex: 1,
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: `${fontSize}px`,
                lineHeight: 1.1,
            }}
        >
            {text}
        </Box>
    );
}

export type OngoingSubmitPayload = TxSubmitPayload;
export type OngoingInitial = TxInitial;
export const OngoingTxForm = TxForm;
