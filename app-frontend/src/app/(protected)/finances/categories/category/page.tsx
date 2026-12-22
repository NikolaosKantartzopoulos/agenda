'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Paper, Stack, Typography, useMediaQuery } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';

import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesPageShell';
import ColorDot from '@/app/(protected)/finances/_components/ColorDot';
import TxChip from '@/app/(protected)/finances/_components/TxChip';
import FinancesResponsiveAction from '@/app/(protected)/finances/_components/FinancesResponsiveAction';

import SubcategoryList from './_components/SubcategoryList';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

export default function CategoryDetailsPage() {
    const router = useRouter();
    const params = useSearchParams();
    const categoryId = params.get('categoryId') ?? '';

    const { activeTeamId } = useMeContext();
    const {
        categories,
        subcategories,
        loadingContext,
        hasLoadedOnce,
        error,
        refreshContext,
        deleteCategory,
        deleteSubcategory,
    } = useFinances();

    const [deleteCatOpen, setDeleteCatOpen] = React.useState(false);
    const [deletingCat, setDeletingCat] = React.useState(false);
    const [deleteSubOpen, setDeleteSubOpen] = React.useState(false);
    const [deletingSub, setDeletingSub] = React.useState(false);
    const [subToDeleteId, setSubToDeleteId] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (activeTeamId && categoryId) void refreshContext();
    }, [activeTeamId, categoryId, refreshContext]);

    const cat = React.useMemo(
        () => categories.find(c => c.categoryId === categoryId),
        [categories, categoryId]
    );

    const subsForCategory = React.useMemo(
        () => subcategories.filter(s => s.categoryId === categoryId),
        [subcategories, categoryId]
    );

    const onEditCategory = () => {
        if (!activeTeamId || !categoryId) return;
        router.push(`/finances/categories/update?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const onAddSubcategory = () => {
        if (!activeTeamId || !categoryId) return;
        router.push(`/finances/subcategories/create?teamId=${activeTeamId}&categoryId=${categoryId}`);
    };

    const onAddBudgetEntryForSub = (subcategoryId: string) => {
        if (!activeTeamId || !categoryId) return;
        router.push(
            `/finances/budget-entries/create?teamId=${activeTeamId}&categoryId=${categoryId}&subcategoryId=${subcategoryId}`
        );
    };

    const onEditBudgetEntryForSub = (entryId: string) => {
        if (!activeTeamId) return;
        router.push(`/finances/budget-entries/update?teamId=${activeTeamId}&budgetEntryId=${entryId}`);
    };

    const onEditSubcategory = (subcategoryId: string) => {
        if (!activeTeamId || !categoryId) return;
        router.push(
            `/finances/subcategories/update?teamId=${activeTeamId}&subcategoryId=${subcategoryId}&categoryId=${categoryId}`
        );
    };

    const askDeleteCategory = () => setDeleteCatOpen(true);
    const confirmDeleteCategory = async () => {
        if (!categoryId) return;
        setDeletingCat(true);
        try {
            await deleteCategory(categoryId);
            setDeleteCatOpen(false);
            router.push('/finances/categories/all');
        } finally {
            setDeletingCat(false);
        }
    };

    const askDeleteSub = (subcategoryId: string) => {
        setSubToDeleteId(subcategoryId);
        setDeleteSubOpen(true);
    };
    const confirmDeleteSub = async () => {
        if (!subToDeleteId) return;
        setDeletingSub(true);
        try {
            await deleteSubcategory(subToDeleteId, { forceIfNoTransactions: true });
            setDeleteSubOpen(false);
            setSubToDeleteId(null);
        } finally {
            setDeletingSub(false);
        }
    };

    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    const headerActions = (
        <Stack direction="row" spacing={isDesktop ? 0.5 : 0.25} useFlexGap sx={{
            flexWrap: "wrap"
        }}>
            <FinancesResponsiveAction
                label={isDesktop ? tr("Add subcategory") : tr("Add sub")}
                icon={AddIcon}
                onClick={() => onAddSubcategory()}
                color="primary"
            />
            <FinancesResponsiveAction
                label={tr("Edit")}
                icon={EditIcon}
                onClick={() => onEditCategory()}
            />
            <FinancesResponsiveAction
                label={tr("Delete")}
                icon={DeleteOutlined}
                onClick={() => askDeleteCategory()}
                color="error"
                iconOnly
            />
        </Stack>
    );

    if (!activeTeamId || !categoryId) {
        return (
            <FinancesPageShell title={tr("Category")}>
                <Alert severity="warning">{tr("Missing team or category in the URL.")}</Alert>
            </FinancesPageShell>
        );
    }

    if (loadingContext && !hasLoadedOnce) {
        return (
            <FinancesPageShell title={tr("Category")}>
                <LoadingSpinner centered />
            </FinancesPageShell>
        );
    }

    if (hasLoadedOnce && !cat) {
        return (
            <FinancesPageShell title={tr("Category")}>
                <Alert severity="error">{tr("Category not found.")}</Alert>
            </FinancesPageShell>
        );
    }

    const catHex = cat?.effectiveHexColor ?? cat?.categoryHexColor ?? undefined;

    return (
        <FinancesPageShell
            title={cat?.categoryDisplayName ?? tr("Category")}
            actions={headerActions}
            maxWidth={960}
        >
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{
                    alignItems: "center",
                    flexWrap: "wrap",
                    mb: 2,
                    mt: -0.5
                }}>
                <ColorDot color={catHex} size={10} radius={2} />
                <TxChip tx={cat?.categoryTransactionType} txLabel={cat?.categoryTransactionTypeDisplayName} />
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>
                    {tr(subsForCategory.length === 1 ? "{0} subcategory" : "{0} subcategories", [subsForCategory.length])}
                </Typography>
            </Stack>
            <Stack spacing={2}>
                {error && !deleteCatOpen && !deleteSubOpen && (
                    <Alert severity="error">{error}</Alert>
                )}

                <Paper variant="outlined" sx={{ p: 2 }}>
                    <SubcategoryList
                        items={subsForCategory}
                        onAddSub={onAddSubcategory}
                        onEditSub={onEditSubcategory}
                        onDeleteSub={askDeleteSub}
                        onAddBudgetEntry={onAddBudgetEntryForSub}
                        onEditBudgetEntry={onEditBudgetEntryForSub}
                    />
                </Paper>
            </Stack>
            <ConfirmDialog
                open={deleteCatOpen}
                title={tr("Delete category?")}
                body={
                    <>

                        {tr("Delete")} <b>{cat?.categoryDisplayName ?? tr("this category")}</b>  {tr("and all its subcategories? This cannot be undone.")}
                    </>
                }
                loading={deletingCat}
                onCancel={() => setDeleteCatOpen(false)}
                onConfirm={confirmDeleteCategory}
                confirmColor="error"
                confirmLabel={tr("Delete")}
                confirmIcon={<DeleteOutlined />}
            />
            <ConfirmDialog
                open={deleteSubOpen}
                title={tr("Delete subcategory?")}
                body={tr("Delete this subcategory? This cannot be undone.")}
                loading={deletingSub}
                onCancel={() => setDeleteSubOpen(false)}
                onConfirm={confirmDeleteSub}
                confirmColor="error"
                confirmLabel={tr("Delete")}
                confirmIcon={<DeleteOutlined />}
            />
        </FinancesPageShell>
    );
}
