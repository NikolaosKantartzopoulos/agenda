'use client';

import { translate as tr } from '@/i18n/translate';
import { Alert, Box, Button, IconButton, Stack, Tooltip, Typography, Chip } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LoadingSpinner from '@/components/LoadingSpinner';
import TotalsHeader from './_components/TotalsHeader';
import FinalizeCategoryCards from './_components/FinalizeCategoryCards';
import useFinalizeYearlyBudgetPage from './_hooks/useFinalizeYearlyBudgetPage';
import { formatMoney } from './_utils/finalizeHelpers';

export default function FinalizeYearlyBudgetPerEntryPage() {
    const vm = useFinalizeYearlyBudgetPage();

    if (!vm.activeTeamId) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    if (vm.loading) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 3
                }}>
                <LoadingSpinner centered />
            </Box>
        );
    }

    if (!vm.year) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error">{tr("Missing year from selection.")}</Alert>
                <Button sx={{ mt: 2 }} variant="outlined" onClick={vm.onBack}>{tr("Go back")}</Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 1100,
                mx: "auto",
                p: 2,
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: 1
            }}>
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    gap: 1,
                    mb: 1
                }}>
                <Tooltip title={tr("Back to selection")}>
                    <IconButton onClick={vm.onBack}>
                        <ArrowBackIcon />
                    </IconButton>
                </Tooltip>
                <Typography variant="body1" sx={{
                    fontWeight: 700
                }}>{tr("Finalize yearly budget")}</Typography>
                <Chip size="small" variant="outlined" label={vm.year} sx={{ ml: 1 }} />
                {vm.checkingExisting ? (
                    <Chip size="small" variant="outlined" label={tr("Checking existing…")} sx={{ ml: 1 }} />
                ) : null}
            </Stack>
            {vm.error && <Alert severity="error">{vm.error}</Alert>}
            <Alert severity="info">
                Enter <b>{tr("positive amounts")}</b>  {tr("per entry. We&apos;ll treat Income as")} <b>+</b>  {tr("and Expenses as")} <b>−</b>.
            </Alert>
            {vm.existingBudgetUrl ? (
                <Alert severity="warning" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

                    {tr("A yearly budget for")} <b>{vm.year}</b>  {tr("already exists.")}
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() => vm.openExisting(vm.existingBudgetUrl!)}
                        sx={{ ml: 1 }}
                    >

                        {tr("Open")} {vm.year}  {tr("budget")}
                    </Button>
                </Alert>
            ) : null}
            <TotalsHeader income={vm.totals.income} expense={vm.totals.expense} net={vm.totals.net} />
            <FinalizeCategoryCards
                sortedCats={vm.sortedCats}
                catTotals={vm.totals.catTotals}
                subTotals={vm.totals.subTotals}
                entryById={vm.entryById}
                memberByUsername={vm.memberByUsername}
                onChangeAmount={vm.onChangeAmount}
            />
            <Stack
                direction="row"
                sx={{
                    justifyContent: "flex-end",
                    gap: 1
                }}>
                <Button variant="outlined" onClick={vm.onReset}>{tr("Reset amounts")}</Button>
                <Button
                    variant="contained"
                    onClick={vm.onSubmit}
                    disabled={vm.submitBusy || vm.entriesEditable.length === 0}
                >
                    {vm.submitBusy
                        ? tr("Submitting…")
                        : tr("Submit {0} budget (Net {1})", [vm.year, formatMoney(vm.totals.net)])}
                </Button>
            </Stack>
        </Box>
    );
}
