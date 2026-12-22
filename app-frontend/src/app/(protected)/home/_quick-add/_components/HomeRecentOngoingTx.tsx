'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Card, CardContent, Typography } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { useMeContext } from '@/contexts/me-context';

import TxListMobile from '@/app/(protected)/finances/transactions/_components/TxListMobile';
import type { TxRow } from '@/app/(protected)/finances/transactions/_components/types';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { invalidateTransactionCache } from '@/app/(protected)/finances/transactions/_helpers/invalidateTransactionCache';
import { transactionDuplicateHref } from '@/app/(protected)/finances/transactions/_utils/transactionDuplicateHref';
import { useHomeDashboardContext } from '@/app/(protected)/home/_context/home-dashboard-context';
import type {
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
} from '@/lib/api/v1/finances/finances-types';

export default function HomeRecentOngoingTx() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();
    const { data, isLoading, error, categoryById, subcategoryById, entryById } =
        useHomeDashboardContext();

    const [deleteId, setDeleteId] = React.useState<string | null>(null);

    const { colorForCategory, colorForSubcategory, colorForEntryId, colorForUser, labelForEntry } =
        useFinancesUi({ contextOverride: data?.financesContext ?? null });

    const rows = React.useMemo(() => {
        const latest = data?.latestOngoingTransactions ?? [];
        return [...latest]
            .sort((a, b) => {
                const ua = new Date(a.updatedAt).getTime();
                const ub = new Date(b.updatedAt).getTime();
                if (ub !== ua) return ub - ua;

                const ta = new Date(a.transactionDate).getTime();
                const tb = new Date(b.transactionDate).getTime();
                return tb - ta;
            })
            .slice(0, 5);
    }, [data?.latestOngoingTransactions]);

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const url = `${API_BASE}/v1/finances/transactions/${id}`;
            await apiFetch(url, { method: 'DELETE' });
        },
        onSuccess: () => {
            void invalidateTransactionCache(queryClient, activeTeamId);
            setDeleteId(null);
        },
    });

    const txRows: TxRow[] = React.useMemo(
        () =>
            rows.map(
                (tx) =>
                    ({
                        id: tx.id,
                        amount: tx.amount,
                        note: tx.note ?? undefined,
                        categoryId: tx.categoryId ?? undefined,
                        subcategoryId: tx.subcategoryId ?? undefined,
                        budgetEntryId: tx.budgetEntryId ?? undefined,
                        username: tx.username ?? undefined,
                        transactionDate: tx.transactionDate,
                        type: tx.type,
                        updatedAt: tx.updatedAt,
                    }) as TxRow,
            ),
        [rows],
    );

    const getCategoryName = React.useCallback(
        (id?: string | null) => {
            if (!id) return '';
            const c = categoryById[id] as FinancialCategoryContextDto | undefined;
            return c?.categoryDisplayName ?? id;
        },
        [categoryById],
    );

    const getSubcategoryName = React.useCallback(
        (id?: string | null) => {
            if (!id) return '';
            const s = subcategoryById[id] as FinancialSubcategoryContextDto | undefined;
            return s?.subcategoryDisplayName ?? id;
        },
        [subcategoryById],
    );

    const getEntryLabel = React.useCallback(
        (r: TxRow) => {
            if (r.budgetEntryId) {
                const be = entryById[r.budgetEntryId];
                if (be?.entryDisplayName) return be.entryDisplayName;
                const u = be?.budgetEntryTiedUserUsername ?? r.username ?? null;
                return labelForEntry({ username: u });
            }
            return labelForEntry({ username: r.username ?? null });
        },
        [entryById, labelForEntry],
    );

    const getEntryColor = React.useCallback(
        (r: TxRow) => {
            if (r.budgetEntryId) return colorForEntryId(r.budgetEntryId);
            return colorForUser(r.username ?? null);
        },
        [colorForEntryId, colorForUser],
    );

    const handleRowClick = React.useCallback(
        (r: TxRow) => {
            const sp = new URLSearchParams();
            sp.set('id', r.id);
            if (r.categoryId) sp.set('categoryId', r.categoryId);
            if (r.subcategoryId) sp.set('subcategoryId', r.subcategoryId);
            if (r.budgetEntryId) sp.set('budgetEntryId', r.budgetEntryId);
            if (r.username) sp.set('username', r.username);
            if (r.amount != null) sp.set('amount', String(r.amount));
            if (r.transactionDate) {
                const d = new Date(r.transactionDate);
                sp.set('date', d.toISOString().slice(0, 10));
            }
            if (r.note) sp.set('note', r.note);

            router.push(`/finances/transactions/ongoing/update?${sp.toString()}`);
        },
        [router],
    );

    const handleAskDelete = React.useCallback((id: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setDeleteId(id);
    }, []);

    const handleDuplicate = React.useCallback((row: TxRow) => {
        router.push(transactionDuplicateHref('ongoing', row));
    }, [router]);

    const handleCancelDelete = React.useCallback(() => {
        if (deleteMutation.isPending) return;
        setDeleteId(null);
    }, [deleteMutation.isPending]);

    const handleConfirmDelete = React.useCallback(() => {
        if (deleteId) deleteMutation.mutate(deleteId);
    }, [deleteId, deleteMutation]);

    return (
        <Box sx={{ height: '100%', minHeight: 0, minWidth: 0 }}>
            <Card
                variant="outlined"
                sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <CardContent
                    sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: { xs: 'flex-start', md: 'flex-end' },
                        p: 0,
                        '&:last-child': { pb: 0 },
                    }}
                >
                    {isLoading && <LoadingSpinner sx={{ py: 2, minHeight: 64 }} />}

                    {error && !isLoading && (
                        <Alert severity="error" sx={{ mt: 1 }}>
                            {error.message}
                        </Alert>
                    )}

                    {!isLoading && !error && txRows.length === 0 && (
                        <Typography
                            variant="body2"
                            sx={{
                                color: 'text.secondary',
                            }}
                        >

                            {tr("No ongoing transactions yet.")}
                        </Typography>
                    )}

                    {!isLoading && !error && txRows.length > 0 && (
                        <Box sx={{ minWidth: 0 }}>
                            <TxListMobile
                                kind="ongoing"
                                rows={txRows}
                                onRowClick={handleRowClick}
                                onAskDelete={handleAskDelete}
                                onDuplicate={handleDuplicate}
                                openActionsOnRowClick={false}
                                fmtDate={formatDate}
                                getCategoryName={getCategoryName}
                                getSubcategoryName={getSubcategoryName}
                                getEntryLabel={getEntryLabel}
                                getEntryColor={getEntryColor}
                                colorForCategory={colorForCategory}
                                colorForSubcategory={colorForSubcategory}
                            />
                        </Box>
                    )}
                </CardContent>
            </Card>
            <ConfirmDialog
                open={!!deleteId}
                title={tr("Delete transaction?")}
                body={tr("This action cannot be undone.")}
                error={deleteMutation.error?.message ?? null}
                loading={deleteMutation.isPending}
                onCancel={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                confirmLabel={tr("Delete")}
                confirmColor="error"
            />
        </Box>
    );
}
