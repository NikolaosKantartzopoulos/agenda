'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Alert,
    Box,
    IconButton,
    Stack,
    Typography,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    LinearProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useMeContext } from '@/contexts/me-context';
import { useYearlyBudgetYear } from './useYearlyBudgetYear';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import { setupFontSx } from '../../_components/FinancesSetupPage';
import YearlyBudgetYearHeader from './_components/YearlyBudgetYearHeader';
import YearlyBudgetCategoryGrid from './_components/YearlyBudgetCategoryGrid';
import BudgetAmountEditDialog from '../../_components/BudgetAmountEditDialog';
import YearlyBudgetAddEntryDialog from './_components/YearlyBudgetAddEntryDialog';
import YearlyBudgetDeleteDialog from './_components/YearlyBudgetDeleteDialog';

export default function YearlyBudgetYearPage() {
    const t = useT();
    const router = useRouter();
    const params = useParams<{ year: string }>();
    const year = Number(params?.year);
    const { activeTeamId } = useMeContext();

    const vm = useYearlyBudgetYear(year);
    const pageSearchRef = usePageSearchInputRef(vm.addOpen);

    const goAll = () => router.push('/finances/yearly-budget/all');

    if (!activeTeamId) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: 'auto',
                    p: 2,
                }}
            >
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </Box>
        );
    }

    if (!year || Number.isNaN(year)) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: 'auto',
                    p: 2,
                }}
            >
                <Alert severity="error">{tr('Invalid year.')}</Alert>
            </Box>
        );
    }

    if (vm.loading) {
        return <LoadingSpinner centered />;
    }

    if (vm.error || !vm.tree || !vm.computed) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: 'auto',
                    p: 2,
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        alignItems: 'center',
                        gap: 1,
                        mb: 1,
                    }}
                >
                    <IconButton onClick={goAll}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        {tr('Yearly budget')}
                    </Typography>
                </Stack>
                <Alert severity="error">{vm.error ?? tr('No data')}</Alert>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                ...setupFontSx,
                maxWidth: 1180,
                mx: 'auto',
                px: { xs: 2, md: 3 },
                py: 3,
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: { xs: 1, sm: 1 },
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
            }}
        >
            <YearlyBudgetYearHeader
                year={year}
                cardSort={vm.cardSort}
                setCardSort={vm.setCardSort}
                income={vm.computed.income}
                expense={vm.computed.expense}
                net={vm.computed.net}
                formatMoney={vm.formatMoney}
                onBack={goAll}
                onAddEntry={() => vm.setAddOpen(true)}
                onDeleteBudget={() => vm.setDelOpen(true)}
                onFill={() => {
                    vm.setFillError(null);
                    vm.setFillOpen(true);
                }}
                busy={vm.fillBusy || vm.modalBusy || vm.addBusy || vm.delBusy}
            />
            {vm.fillResult && (
                <Alert severity="success" onClose={() => vm.setFillResult(null)} sx={{ mb: 1 }}>
                    {vm.fillResult}
                </Alert>
            )}
            <Dialog
                open={vm.fillOpen}
                onClose={() => !vm.fillBusy && vm.setFillOpen(false)}
                fullWidth
                maxWidth="sm"
                sx={setupFontSx}
            >
                <DialogTitle>{tr('Fill from budget entries')}</DialogTitle>
                <DialogContent>
                    <Typography sx={{ fontSize: '0.875rem', mb: 1.5 }}>
                        {tr(
                            'Replace planned annual amounts for {0} entries with their current budget-entry annual amounts.',
                            [vm.fillPlan.updates.length],
                        )}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mb: 2 }}>
                        {tr('Only entries already included in this yearly budget are updated.')}
                    </Typography>
                    {vm.fillPlan.updates.length > 0 && (
                        <Box
                            component="table"
                            sx={{
                                width: '100%',
                                tableLayout: 'fixed',
                                borderCollapse: 'collapse',
                                mb: 2,
                                '& th, & td': {
                                    py: 1.25,
                                    px: 1,
                                    borderBottom: 1,
                                    borderColor: 'divider',
                                    verticalAlign: 'top',
                                    overflowWrap: 'anywhere',
                                },
                                '& th': {
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    color: 'text.secondary',
                                    bgcolor: 'action.hover',
                                },
                            }}
                        >
                            <colgroup>
                                <col style={{ width: '44%' }} />
                                <col style={{ width: '28%' }} />
                                <col style={{ width: '28%' }} />
                            </colgroup>
                            <thead>
                                <tr>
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
                                {vm.fillPlan.updates.map((change) => (
                                    <tr key={change.lineId}>
                                        <td>
                                            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                                                {change.subcategoryName} · {change.entryName}
                                            </Typography>
                                            <Typography
                                                sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.5 }}
                                            >
                                                {change.categoryName}
                                            </Typography>
                                        </td>
                                        <td align="right">
                                            <Typography
                                                sx={{
                                                    fontSize: '0.8rem',
                                                    fontVariantNumeric: 'tabular-nums',
                                                    color: 'text.secondary',
                                                }}
                                            >
                                                {vm.formatMoney(change.currentAmount)}
                                            </Typography>
                                        </td>
                                        <td align="right">
                                            <Typography
                                                sx={{
                                                    fontSize: '0.8rem',
                                                    fontVariantNumeric: 'tabular-nums',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {vm.formatMoney(change.amount)}
                                            </Typography>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Box>
                    )}
                    {!vm.fillPlan.updates.length && vm.fillPlan.matched > 0 && !vm.fillBusy && (
                        <Alert severity="info">
                            {tr('All available amounts already match budget entries.')}
                        </Alert>
                    )}
                    {vm.fillPlan.skipped > 0 && (
                        <Alert severity="warning" sx={{ mt: 1 }}>
                            {tr(
                                '{0} entries have no matching budget amount or line identifier and will be skipped.',
                                [vm.fillPlan.skipped],
                            )}
                        </Alert>
                    )}
                    {vm.fillError && (
                        <Alert severity="error" sx={{ mt: 1 }}>
                            {vm.fillError}
                        </Alert>
                    )}
                    {vm.fillBusy && (
                        <Box sx={{ mt: 2 }}>
                            <LinearProgress
                                variant="determinate"
                                value={vm.fillTotal ? (vm.fillProgress / vm.fillTotal) * 100 : 0}
                            />
                            <Typography aria-live="polite" sx={{ fontSize: '0.8rem', mt: 1 }}>
                                {tr('Updating {0} of {1}…', [vm.fillProgress, vm.fillTotal])}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button color="inherit" onClick={() => vm.setFillOpen(false)} disabled={vm.fillBusy}>
                        {tr('Cancel')}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => void vm.fillFromBudgetEntries()}
                        disabled={vm.fillBusy || !vm.fillPlan.updates.length}
                    >
                        {vm.fillBusy ? tr('Saving…') : tr('Fill values')}
                    </Button>
                </DialogActions>
            </Dialog>
            <YearlyBudgetCategoryGrid
                categories={vm.computed.categories}
                cardSort={vm.cardSort}
                lookup={{
                    categoryById: vm.categoryById,
                    subcategoryById: vm.subcategoryById,
                    entryById: vm.entryById,
                }}
                formatMoney={vm.formatMoney}
                onEditEntry={(entryId, label, amount, lineId) => {
                    void vm.openEdit(entryId, label, amount, lineId);
                }}
                onDeleteEntry={(entryId, lineId) => {
                    void vm.deleteEntry(entryId, lineId);
                }}
            />
            <BudgetAmountEditDialog
                open={vm.modalOpen}
                busy={vm.modalBusy}
                error={vm.modalErr}
                entryName={vm.currentEntry?.name}
                amount={vm.currentAmount}
                onAmountChange={vm.setCurrentAmount}
                onClose={vm.closeModal}
                onSave={() => void vm.submitEdit()}
                isValidAmount={vm.isFiniteNumber(vm.currentAmount)}
            />
            <YearlyBudgetAddEntryDialog
                open={vm.addOpen}
                busy={vm.addBusy}
                error={vm.addErr}
                year={year}
                search={vm.search}
                onSearchChange={vm.setSearch}
                rows={vm.availableToAdd}
                formatMoney={vm.formatMoney}
                searchInputRef={pageSearchRef}
                searchPlaceholder={t('common.search')}
                onClose={() => vm.setAddOpen(false)}
                onAdd={(entryId, defaultAmount) => void vm.addLine(entryId, defaultAmount)}
            />
            <YearlyBudgetDeleteDialog
                open={vm.delOpen}
                busy={vm.delBusy}
                error={vm.delErr}
                year={year}
                onClose={() => vm.setDelOpen(false)}
                onConfirm={async () => {
                    const ok = await vm.deleteYearlyBudget();
                    if (ok) goAll();
                }}
            />
        </Box>
    );
}
