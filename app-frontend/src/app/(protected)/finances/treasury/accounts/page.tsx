'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box, Typography, Button, IconButton,
    Paper, Table, TableHead, TableBody, TableRow,
    TableCell, TableContainer
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import Link from 'next/link';
import { useMeContext } from '@/contexts/me-context';
import { useTreasuryLogic } from '@/app/(protected)/finances/treasury/_hooks/useTreasuryLogic';
import type { TreasuryAccountDto } from '@/app/(protected)/finances/_types/treasury-types';
import {UpsertAccountDialog} from "@/app/(protected)/finances/treasury/_components/UpsertAccountDialog";
import {OwnerPill} from "@/app/(protected)/finances/treasury/_components/OwnerPill";
import {SnapshotDialog} from "@/app/(protected)/finances/treasury/_components/SnapshotDialog";
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import FinancesRowActionsMenu from '@/app/(protected)/finances/_components/FinancesRowActionsMenu';
import { TREASURY_HEADER_CONTROL_SX } from '@/app/(protected)/finances/treasury/_utils/treasuryHeaderSx';


export default function TreasuryAccountsPage() {
    const { userContextData, activeTeamId } = useMeContext();

    // ── Hook: all service calls centralized
    const {
        accounts,
        loadingAccounts,
        accountsError,
        refreshAccounts,
        createAccount,
        patchAccount,
        deleteAccount,
        // snapshot helpers
        fetchLatestValuesMap,
        createSnapshot,
    } = useTreasuryLogic(activeTeamId);

    // UI state
    const [createOpen, setCreateOpen] = React.useState(false);
    const [editOpen, setEditOpen] = React.useState<TreasuryAccountDto | null>(null);
    const [snapOpen, setSnapOpen] = React.useState(false);
    const [snapInitValues, setSnapInitValues] = React.useState<Record<string, number>>({});
    const [pendingDelete, setPendingDelete] = React.useState<TreasuryAccountDto | null>(null);
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const teamMembers = React.useMemo(() => {
        const list = userContextData?.currentTeam?.teamMembers ?? [];
        return list.map(m => ({
            username: m.username,
            displayName: m.displayName ?? m.username,
            primaryColorHex: m.primaryColorHex ?? undefined,
        }));
    }, [userContextData]);

    // Load accounts on mount (if not already by hook)
    React.useEffect(() => {
        if (activeTeamId) void refreshAccounts();
    }, [activeTeamId, refreshAccounts]);

    // Open snapshot modal with latest values prefilled (or 0)
    const onOpenSnapshot = React.useCallback(async () => {
        if (!activeTeamId || !accounts) return;
        const latest = await fetchLatestValuesMap(); // map accountId -> number
        const seed: Record<string, number> = {};
        accounts.forEach(a => { seed[a.accountId] = latest[a.accountId] ?? 0; });
        setSnapInitValues(seed);
        setSnapOpen(true);
    }, [activeTeamId, accounts, fetchLatestValuesMap]);

    // ── Render guards
    if (!activeTeamId) {
        return (
            <Box sx={{
                p: 3
            }}><Typography>{tr("No active team selected.")}</Typography></Box>
        );
    }
    if (loadingAccounts) {
        return <LoadingSpinner centered />;
    }
    if (accountsError) {
        return (
            <Box
                sx={{
                    p: 4,
                    textAlign: "center"
                }}><Typography color="error">{accountsError}</Typography></Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: "auto",
                p: 2,
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1
            }}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: `${TREASURY_HEADER_CONTROL_SX.height}px repeat(2, minmax(0, 1fr))`,
                    mb: 1,
                    minWidth: 0,
                    gap: { xs: 0.5, sm: 1 },
                    '& .MuiButton-root': {
                        minWidth: 0,
                        minHeight: TREASURY_HEADER_CONTROL_SX.height,
                        px: { xs: 0.5, sm: 1 },
                        whiteSpace: 'normal',
                        textAlign: 'center',
                        '& .MuiButton-startIcon': {
                            flexShrink: 0,
                            ml: 0,
                            mr: 0.5,
                        },
                    },
                }}
            >
                <IconButton
                    component={Link}
                    href="/finances/treasury/view"
                    aria-label={tr("View overview")}
                    title={tr("View overview")}
                    color="primary"
                    size="small"
                    sx={{ ...TREASURY_HEADER_CONTROL_SX, width: TREASURY_HEADER_CONTROL_SX.height, alignSelf: 'center' }}
                >
                    <ArrowBackIcon fontSize="small" />
                </IconButton>

                <Button
                    startIcon={<AddIcon />}
                    variant="contained"
                    onClick={() => setCreateOpen(true)}
                    size="small"
                >
                    {tr("New account")}
                </Button>

                <Button
                    startIcon={<PaymentsOutlinedIcon />}
                    variant="contained"
                    onClick={onOpenSnapshot}
                    size="small"
                >
                    {tr("Enter amounts")}
                </Button>
            </Box>
            {/* Accounts table */}
            <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto' }}>
                <Table
                    size="small"
                    stickyHeader
                    sx={{ '& .MuiTableCell-root': { px: { xs: 1, sm: 2 } } }}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell>{tr("Display name")}</TableCell>
                            <TableCell>{tr("Owner")}</TableCell>
                            <TableCell
                                align="right"
                                sx={{ width: { xs: '1%', sm: 120 }, whiteSpace: 'nowrap' }}
                            >
                                {tr("Actions")}
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {(accounts ?? []).map((r) => (
                            <TableRow key={r.accountId} hover>
                                <TableCell sx={{ fontWeight: 600 }}>{r.displayName}</TableCell>
                                <TableCell>
                                    <OwnerPill
                                        username={r.ownerUsername}
                                        display={r.ownerDisplayName ?? r.ownerUsername ?? undefined}
                                        color={r.ownerPrimaryColorHex ?? undefined}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <FinancesRowActionsMenu
                                        actions={[
                                            {
                                                key: 'edit',
                                                label: tr('Edit'),
                                                icon: EditOutlinedIcon,
                                                onClick: () => setEditOpen(r),
                                            },
                                            {
                                                key: 'delete',
                                                label: tr('Delete'),
                                                icon: DeleteOutlinedIcon,
                                                onClick: () => setPendingDelete(r),
                                                destructive: true,
                                            },
                                        ]}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}

                        {accounts?.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body2" sx={{ opacity: 0.7 }}>

                                        {tr("No accounts yet. Create your first one.")}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            {/* Create dialog */}
            <UpsertAccountDialog
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                title={tr("New treasury account")}
                teamMembers={teamMembers}
                onSubmit={async (p) => {
                    await createAccount(p);
                    await refreshAccounts();
                }}
            />
            {/* Edit dialog */}
            <UpsertAccountDialog
                open={!!editOpen}
                onClose={() => setEditOpen(null)}
                title={tr("Edit treasury account")}
                initial={
                    editOpen
                        ? { displayName: editOpen.displayName, ownerUsername: editOpen.ownerUsername ?? '' }
                        : undefined
                }
                teamMembers={teamMembers}
                onSubmit={async (p) => {
                    if (!editOpen) return;
                    await patchAccount(editOpen.accountId, p);
                    await refreshAccounts();
                }}
            />
            {/* Record snapshot dialog */}
            <SnapshotDialog
                open={snapOpen}
                onClose={() => setSnapOpen(false)}
                accounts={accounts ?? []}
                initialValues={snapInitValues}
                onSubmit={async (payload) => {
                    await createSnapshot(payload.dateIso, payload.entries);
                    setSnapOpen(false);
                }}
            />
            <ConfirmDialog
                open={!!pendingDelete}
                title={tr("Delete account?")}
                body={
                    pendingDelete
                        ? tr("Delete account “{0}”? This also deletes its snapshots.", [pendingDelete.displayName])
                        : tr("This cannot be undone.")
                }
                loading={deleteLoading}
                onCancel={() => {
                    if (!deleteLoading) setPendingDelete(null);
                }}
                onConfirm={() => {
                    if (!pendingDelete) return;
                    setDeleteLoading(true);
                    void deleteAccount(pendingDelete.accountId)
                        .then(refreshAccounts)
                        .finally(() => {
                            setDeleteLoading(false);
                            setPendingDelete(null);
                        });
                }}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
