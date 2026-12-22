'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import { IconButton, Tooltip, Box, Button } from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import { ENTRY_SYNC_HREF } from '../../_data/dashboardSections';
import ImportBudgetYearDialog from '../_components/ImportBudgetYearDialog';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Stack, Typography } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';

import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import CategorySection from '../_components/CategorySection';
import DeleteEntryDialog from '../_components/DeleteEntryDialog';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import SetupListToolbar from '../../_components/SetupListToolbar';
import { useFinances } from '../../_hooks/useFinances';
import { financesPageCopy } from '@/app/(protected)/finances/_utils/financesUiLabels';
import { useBudgetEntriesController } from '@/app/(protected)/finances/_hooks/useBudgetEntriesController';

export default function BudgetEntriesAllPage() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const categoryFilter = params.get('categoryId') || 'all';
    const [query, setQuery] = React.useState('');
    const { categories, entries, hasLoadedOnce } = useFinances();
    const [importOpen, setImportOpen] = React.useState(false);
    const [importResult, setImportResult] = React.useState<string | null>(null);
    const setCategoryFilter = (value: string) =>
        router.replace(value === 'all' ? pathname : `${pathname}?categoryId=${encodeURIComponent(value)}`, {
            scroll: false,
        });

    const {
        activeTeamId,
        categoryGroups,
        money,
        loadingContext,
        error,
        refreshContext,
        confirmOpen,
        deleting,
        deletingId,
        askDelete,
        handleDelete,
        closeConfirm,
        uiError,
        clearError,
        goCreate,
        goEditEntry,
        goOpenCategory,
    } = useBudgetEntriesController();

    const visibleGroups = categoryGroups
        .filter(({ category }) => categoryFilter === 'all' || category.categoryId === categoryFilter)
        .map((group) => ({
            ...group,
            rows: group.rows.filter((row) =>
                `${group.category.categoryDisplayName} ${row.subName} ${row.who}`
                    .toLocaleLowerCase()
                    .includes(query.trim().toLocaleLowerCase()),
            ),
        }))
        .filter((group) => group.rows.length > 0);
    const totalCount = categoryGroups.reduce((count, group) => count + group.rows.length, 0);
    const visibleCount = visibleGroups.reduce((count, group) => count + group.rows.length, 0);

    if (!activeTeamId) {
        return (
            <FinancesPageShell title={financesPageCopy.budgetEntries.title}>
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </FinancesPageShell>
        );
    }

    if (loadingContext && !hasLoadedOnce) {
        return (
            <FinancesPageShell title={financesPageCopy.budgetEntries.title}>
                <LoadingSpinner centered />
            </FinancesPageShell>
        );
    }

    if (error) {
        return (
            <FinancesPageShell title={financesPageCopy.budgetEntries.title}>
                <Alert severity="error">{error}</Alert>
            </FinancesPageShell>
        );
    }

    return (
        <FinancesPageShell
            title={financesPageCopy.budgetEntries.title}
            subtitle={financesPageCopy.budgetEntries.subtitle}
            actions={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                        component={Link}
                        href={ENTRY_SYNC_HREF}
                        variant="outlined"
                        startIcon={<SyncAltIcon />}
                        sx={{ borderRadius: 2, minHeight: 40 }}
                    >
                        {tr('Sync entry amounts')}
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<SyncIcon />}
                        onClick={() => setImportOpen(true)}
                        sx={{ borderRadius: 2, minHeight: 40 }}
                    >
                        {tr('Set amounts from budget year')}
                    </Button>
                    <Button
                        variant="contained"
                        disableElevation
                        startIcon={<AddIcon />}
                        onClick={() =>
                            categoryFilter === 'all'
                                ? goCreate()
                                : router.push(
                                      `/finances/budget-entries/create?teamId=${activeTeamId}&categoryId=${encodeURIComponent(categoryFilter)}`,
                                  )
                        }
                        sx={{ borderRadius: 2, minHeight: 40, px: 2 }}
                    >
                        {tr('New entry')}
                    </Button>
                    <Tooltip title={tr('Refresh')}>
                        <IconButton
                            aria-label={tr('Refresh')}
                            onClick={() => void refreshContext()}
                            sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}
                        >
                            <RefreshIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            }
        >
            {importResult && (
                <Alert severity="success" onClose={() => setImportResult(null)} sx={{ mb: 2 }}>
                    {importResult}
                </Alert>
            )}
            <ImportBudgetYearDialog
                open={importOpen}
                teamId={activeTeamId}
                entries={entries}
                formatMoney={money.format}
                onClose={() => setImportOpen(false)}
                onUpdated={(count, year) =>
                    setImportResult(tr('Updated {0} entries from budget year {1}.', [count, year]))
                }
            />
            {!confirmOpen && uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ mb: 2 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}

            <SetupListToolbar
                query={query}
                onQueryChange={setQuery}
                filter={categoryFilter}
                onFilterChange={setCategoryFilter}
                filterLabel={tr('Category')}
                options={[...categories]
                    .sort((a, b) => a.categoryDisplayName.localeCompare(b.categoryDisplayName))
                    .map((cat) => ({ value: cat.categoryId, label: cat.categoryDisplayName }))}
                count={visibleCount}
                total={totalCount}
            />
            {categoryGroups.length === 0 ? (
                <Alert severity="info">{financesPageCopy.budgetEntries.empty}</Alert>
            ) : visibleGroups.length === 0 ? (
                <Typography
                    sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 2, color: 'text.secondary' }}
                >
                    {tr('No matching results.')}
                </Typography>
            ) : (
                <Stack spacing={2}>
                    {visibleGroups.map((group) => (
                        <CategorySection
                            key={group.category.categoryId}
                            id={`cat-${group.category.categoryId}`}
                            {...group}
                            money={money}
                            onOpenCategory={() => goOpenCategory(group.category.categoryId)}
                            onEditEntry={goEditEntry}
                            onAskDelete={askDelete}
                            deletingId={deletingId}
                        />
                    ))}
                </Stack>
            )}

            <DeleteEntryDialog
                open={confirmOpen}
                deleting={deleting}
                uiError={uiError}
                onClose={closeConfirm}
                onConfirm={handleDelete}
            />
        </FinancesPageShell>
    );
}
