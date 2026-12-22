'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import {
    Alert,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { setupFontSx } from '../../_components/FinancesSetupPage';
import SetupListToolbar from '../../_components/SetupListToolbar';
import LoadingSpinner from '@/components/LoadingSpinner';

import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import ErrorBanner from '@/components/feedback/ErrorBanner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import CategoryCard from '@/app/(protected)/finances/_components/CategoryCard';
import { financesPageCopy } from '@/app/(protected)/finances/_utils/financesUiLabels';
import useFinancesError from '@/app/(protected)/finances/_hooks/useFinancesError';

export default function AllSubcategoriesPage() {
    const router = useRouter();
    const params = useSearchParams();
    const pathname = usePathname();
    const categoryFilter = params.get('categoryId') || 'all';
    const [query, setQuery] = React.useState('');
    const [addOpen, setAddOpen] = React.useState(false);
    const [addCategory, setAddCategory] = React.useState('');
    const setCategoryFilter = (value: string) =>
        router.replace(value === 'all' ? pathname : `${pathname}?categoryId=${encodeURIComponent(value)}`, {
            scroll: false,
        });
    const { activeTeamId } = useMeContext();

    const {
        categories,
        subcategories,
        loadingContext,
        hasLoadedOnce,
        error,
        refreshContext,
        deleteSubcategory,
    } = useFinances();

    const { uiError, clearError, handleError } = useFinancesError();

    const [confirmOpen, setConfirmOpen] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);
    const [toDelete, setToDelete] = React.useState<{ subId: string; displayName: string } | null>(null);

    const sortedCats = React.useMemo(
        () =>
            [...categories].sort((a, b) =>
                (a.categoryDisplayName || '').localeCompare(b.categoryDisplayName || '', undefined, {
                    sensitivity: 'base',
                }),
            ),
        [categories],
    );

    const subsByCat = React.useMemo(() => {
        const map: Record<string, typeof subcategories> = {};
        for (const subcategory2 of subcategories) (map[subcategory2.categoryId] ||= []).push(subcategory2);
        for (const key of Object.keys(map)) {
            map[key].sort((a, b) =>
                (a.subcategoryDisplayName || '').localeCompare(b.subcategoryDisplayName || '', undefined, {
                    sensitivity: 'base',
                }),
            );
        }
        return map;
    }, [subcategories]);

    const visibleGroups = sortedCats
        .filter((cat) => categoryFilter === 'all' || cat.categoryId === categoryFilter)
        .map((category) => ({
            category,
            subs: (subsByCat[category.categoryId] ?? []).filter((sub) =>
                `${sub.subcategoryDisplayName} ${category.categoryDisplayName}`
                    .toLocaleLowerCase()
                    .includes(query.trim().toLocaleLowerCase()),
            ),
        }))
        .filter(({ subs }) => !query.trim() || subs.length > 0);
    const visibleCount = visibleGroups.reduce((count, group) => count + group.subs.length, 0);

    const goCategory = (categoryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/categories/category?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const goAddSub = (categoryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/subcategories/create?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const goEditSub = (subcategoryId: string, categoryId: string) => {
        if (!activeTeamId) return;
        router.push(
            `/finances/subcategories/update?teamId=${activeTeamId}&subcategoryId=${subcategoryId}&categoryId=${categoryId}`,
        );
    };

    const goAddBudgetEntry = (categoryId: string, subcategoryId: string) => {
        if (!activeTeamId) return;
        router.push(
            `/finances/budget-entries/create?teamId=${activeTeamId}&categoryId=${categoryId}&subcategoryId=${subcategoryId}`,
        );
    };

    const goEditBudgetEntry = (entryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/budget-entries/update?teamId=${activeTeamId}&budgetEntryId=${entryId}`);
    };

    const goEditCategory = (categoryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/categories/update?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const goDeleteCategory = (categoryId: string) => {
        if (!activeTeamId) return;
        router.push(
            `/finances/categories/update?teamId=${activeTeamId}&categoryId=${categoryId}&confirmDelete=1`,
        );
    };

    const askDeleteSub = (subcategoryId: string, displayName: string) => {
        clearError();
        setToDelete({ subId: subcategoryId, displayName });
        setConfirmOpen(true);
    };

    const closeDialog = () => {
        if (deleting) return;
        setConfirmOpen(false);
        setToDelete(null);
    };

    const handleDeleteSub = async () => {
        if (!toDelete) return;
        setDeleting(true);
        clearError();
        try {
            await deleteSubcategory(toDelete.subId);
            setConfirmOpen(false);
            setToDelete(null);
        } catch (err: unknown) {
            handleError(err);
            setConfirmOpen(false);
            setToDelete(null);
        } finally {
            setDeleting(false);
        }
    };

    if (!activeTeamId) {
        return (
            <FinancesPageShell title={financesPageCopy.subcategories.title}>
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </FinancesPageShell>
        );
    }

    if (loadingContext && !hasLoadedOnce) {
        return (
            <FinancesPageShell title={financesPageCopy.subcategories.title}>
                <LoadingSpinner centered />
            </FinancesPageShell>
        );
    }

    if (error) {
        return (
            <FinancesPageShell title={financesPageCopy.subcategories.title}>
                <Alert severity="error">{error}</Alert>
            </FinancesPageShell>
        );
    }

    return (
        <FinancesPageShell
            title={financesPageCopy.subcategories.title}
            subtitle={financesPageCopy.subcategories.subtitle}
            actions={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                        variant="contained"
                        disableElevation
                        startIcon={<AddIcon />}
                        onClick={
                            sortedCats.length === 0
                                ? undefined
                                : () => {
                                      if (categoryFilter !== 'all') goAddSub(categoryFilter);
                                      else {
                                          setAddCategory('');
                                          setAddOpen(true);
                                      }
                                  }
                        }
                        disabled={sortedCats.length === 0}
                        sx={{ borderRadius: 2, minHeight: 40, px: 2 }}
                    >
                        {tr('New subcategory')}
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
            <ErrorBanner error={uiError} onClose={clearError} />

            <SetupListToolbar
                query={query}
                onQueryChange={setQuery}
                filter={categoryFilter}
                onFilterChange={setCategoryFilter}
                filterLabel={tr('Category')}
                options={sortedCats.map((cat) => ({ value: cat.categoryId, label: cat.categoryDisplayName }))}
                count={visibleCount}
                total={subcategories.length}
            />
            {sortedCats.length === 0 ? (
                <Alert
                    severity="info"
                    action={
                        <Button size="small" onClick={() => router.push('/finances/categories/create')}>
                            {tr('New category')}
                        </Button>
                    }
                >
                    {financesPageCopy.categories.empty}
                </Alert>
            ) : (
                <Box
                    sx={{
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 2,
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                    }}
                >
                    {visibleGroups.length === 0 && (
                        <Typography sx={{ p: 3, color: 'text.secondary' }}>
                            {tr('No matching results.')}
                        </Typography>
                    )}
                    {visibleGroups.map(({ category: cat, subs }) => (
                        <CategoryCard
                            key={cat.categoryId}
                            category={cat}
                            subcategories={subs}
                            onAddSub={(id) => goAddSub(id)}
                            onEditCategory={(id) => goEditCategory(id)}
                            onDeleteCategory={(id) => goDeleteCategory(id)}
                            onOpenCategory={(id) => goCategory(id)}
                            onAddEntry={(catId, subId) => goAddBudgetEntry(catId, subId)}
                            onEditEntry={(entryId) => goEditBudgetEntry(entryId)}
                            onEditSub={(subId, catId) => goEditSub(subId, catId)}
                            onDeleteSub={(subId, name) => askDeleteSub(subId, name)}
                            onRowClick={(sub) => goEditSub(sub.subcategoryId, sub.categoryId)}
                        />
                    ))}
                </Box>
            )}

            <Dialog sx={setupFontSx} open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle>{tr('New subcategory')}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                        {tr('Choose the category this subcategory belongs to.')}
                    </Typography>
                    <TextField
                        select
                        fullWidth
                        size="small"
                        label={tr('Category')}
                        value={addCategory}
                        onChange={(event) => setAddCategory(event.target.value)}
                    >
                        {sortedCats.map((cat) => (
                            <MenuItem key={cat.categoryId} value={cat.categoryId}>
                                {cat.categoryDisplayName}
                            </MenuItem>
                        ))}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAddOpen(false)}>{tr('Cancel')}</Button>
                    <Button variant="contained" disabled={!addCategory} onClick={() => goAddSub(addCategory)}>
                        {tr('Continue')}
                    </Button>
                </DialogActions>
            </Dialog>
            <ConfirmDialog
                open={confirmOpen}
                loading={deleting}
                title={tr('Delete subcategory?')}
                body={
                    <>
                        {tr('Delete')} <b>{toDelete?.displayName}</b>
                        {tr('? This cannot be undone.')}
                    </>
                }
                onCancel={closeDialog}
                onConfirm={handleDeleteSub}
                confirmLabel={tr('Delete')}
                confirmColor="error"
                confirmIcon={<DeleteOutlined />}
            />
        </FinancesPageShell>
    );
}
