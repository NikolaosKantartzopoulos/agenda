'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
    Alert,
    Box,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    Typography,
} from '@mui/material';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import { useRouter } from 'next/navigation';

import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import LoadingSpinner from '@/components/LoadingSpinner';
import SetupListToolbar from '../../_components/SetupListToolbar';
import CategoryListRow from '@/app/(protected)/finances/_components/CategoryListRow';
import { financesPageCopy } from '@/app/(protected)/finances/_utils/financesUiLabels';
import { subcategoryBudgetEntryCount } from '@/app/(protected)/finances/_utils/budgetEntryRules';

export default function CategoriesAllPage() {
    const router = useRouter();
    const { activeTeamId } = useMeContext();
    const { categories, subcategories, loadingContext, error, deleteCategory, refreshContext } =
        useFinances();

    const [query, setQuery] = React.useState('');
    const [type, setType] = React.useState('all');
    const [confirmId, setConfirmId] = React.useState<string | null>(null);
    const [deleteErr, setDeleteErr] = React.useState<string | null>(null);
    const [deleting, setDeleting] = React.useState(false);

    const subsByCat = React.useMemo(() => {
        const member: Record<string, typeof subcategories> = {};
        for (const subcategory of subcategories) (member[subcategory.categoryId] ||= []).push(subcategory);
        return member;
    }, [subcategories]);

    const sorted = React.useMemo(() => {
        const category2 = [...categories];
        category2.sort((a, b) =>
            a.categoryDisplayName.localeCompare(b.categoryDisplayName, undefined, { sensitivity: 'base' }),
        );
        return category2;
    }, [categories]);

    const visible = sorted.filter(
        (category) =>
            (type === 'all' || category.categoryTransactionType === type) &&
            category.categoryDisplayName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    );

    const goToCreate = () => router.push('/finances/categories/create');
    const goToEdit = (categoryId: string) =>
        router.push(`/finances/categories/update?teamId=${activeTeamId}&categoryId=${categoryId}`);
    const goToDetails = (categoryId: string) =>
        router.push(`/finances/categories/category?teamId=${activeTeamId}&categoryId=${categoryId}`);

    const askDelete = (id: string) => {
        setDeleteErr(null);
        setConfirmId(id);
    };

    const handleDelete = async () => {
        if (!confirmId) return;
        setDeleting(true);
        setDeleteErr(null);
        try {
            await deleteCategory(confirmId);
            setConfirmId(null);
        } catch (e: any) {
            setDeleteErr(e?.api?.message ?? e?.message ?? tr('Failed to delete category'));
        } finally {
            setDeleting(false);
        }
    };

    if (!activeTeamId) {
        return (
            <FinancesPageShell title={financesPageCopy.categories.title}>
                <Alert severity="info">{tr('No active team selected.')}</Alert>
            </FinancesPageShell>
        );
    }

    if (loadingContext) {
        return (
            <FinancesPageShell title={financesPageCopy.categories.title}>
                <LoadingSpinner centered />
            </FinancesPageShell>
        );
    }

    if (error) {
        return (
            <FinancesPageShell title={financesPageCopy.categories.title}>
                <Alert severity="error">{error}</Alert>
            </FinancesPageShell>
        );
    }

    return (
        <FinancesPageShell
            title={financesPageCopy.categories.title}
            subtitle={financesPageCopy.categories.subtitle}
            actions={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                        variant="contained"
                        disableElevation
                        startIcon={<AddIcon />}
                        onClick={goToCreate}
                        sx={{ borderRadius: 2, minHeight: 40, px: 2 }}
                    >
                        {tr('New category')}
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
            <SetupListToolbar
                query={query}
                onQueryChange={setQuery}
                filter={type}
                onFilterChange={setType}
                filterLabel={tr('Type')}
                options={[
                    { value: 'EXPENSE', label: tr('Expense') },
                    { value: 'INCOME', label: tr('Income') },
                ]}
                count={visible.length}
                total={sorted.length}
            />
            {sorted.length === 0 ? (
                <Alert severity="info">{financesPageCopy.categories.empty}</Alert>
            ) : (
                <Box
                    sx={{
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 2,
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                        '& > :nth-of-type(2)': { borderTop: 0 },
                    }}
                >
                    <Box
                        sx={{
                            display: { xs: 'none', md: 'grid' },
                            gridTemplateColumns: 'minmax(0, 1fr) 100px 130px 120px 36px',
                            gap: 1.5,
                            px: 2.5,
                            py: 1.5,
                            bgcolor: 'action.hover',
                            color: 'text.secondary',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                        }}
                    >
                        <span>{tr('Category')}</span>
                        <span>{tr('Type')}</span>
                        <span>{tr('Subcategories')}</span>
                        <span>{tr('Budget entries')}</span>
                        <span />
                    </Box>
                    {visible.length === 0 && (
                        <Typography sx={{ p: 3, color: 'text.secondary' }}>
                            {tr('No matching results.')}
                        </Typography>
                    )}
                    {visible.map((cat) => {
                        const subs = subsByCat[cat.categoryId] ?? [];
                        const entryCount = subs.reduce(
                            (count, sub) => count + subcategoryBudgetEntryCount(sub),
                            0,
                        );
                        return (
                            <CategoryListRow
                                key={cat.categoryId}
                                category={cat}
                                subcategoryCount={subs.length}
                                entryCount={entryCount}
                                onOpen={() => goToDetails(cat.categoryId)}
                                onEdit={() => goToEdit(cat.categoryId)}
                                onDelete={() => askDelete(cat.categoryId)}
                            />
                        );
                    })}
                </Box>
            )}
            <Dialog
                open={Boolean(confirmId)}
                onClose={() => (!deleting ? setConfirmId(null) : undefined)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>{tr('Delete category?')}</DialogTitle>
                <DialogContent>
                    {deleteErr && (
                        <Alert severity="error" sx={{ mb: 1 }}>
                            {deleteErr}
                        </Alert>
                    )}
                    <Typography
                        variant="body2"
                        sx={{
                            color: 'text.secondary',
                        }}
                    >
                        {tr('All subcategories in this category will be removed. This cannot be undone.')}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 2, pb: 2 }}>
                    <Button onClick={() => setConfirmId(null)} disabled={deleting} color="inherit">
                        {tr('Cancel')}
                    </Button>
                    <Button
                        onClick={handleDelete}
                        disabled={deleting}
                        color="error"
                        variant="contained"
                        startIcon={<DeleteOutlined />}
                    >
                        {tr('Delete')}
                    </Button>
                </DialogActions>
            </Dialog>
        </FinancesPageShell>
    );
}
