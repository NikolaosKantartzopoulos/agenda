'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Typography } from '@mui/material';
import { SnapshotDialog } from '@/app/(protected)/finances/treasury/_components/SnapshotDialog';
import LoadingSpinner from '@/components/LoadingSpinner';
import useTreasuryViewPage from './_hooks/useTreasuryViewPage';
import TreasuryViewHeader from './_components/TreasuryViewHeader';
import TreasuryMatrixTable from './_components/TreasuryMatrixTable';

export default function TreasuryViewPage() {
    const vm = useTreasuryViewPage();

    if (!vm.teamIdOrNull) {
        return (
            <Box sx={{
                p: 3
            }}>
                <Typography>{tr("No active team selected.")}</Typography>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: "auto",
                p: 2,
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1
            }}>
            <TreasuryViewHeader
                mode={vm.mode}
                onModeChange={vm.setMode}
                onRecordSnapshot={() => void vm.onOpenRecordSnapshot()}
            />
            {vm.loading ? (
                <LoadingSpinner centered />
            ) : vm.error ? (
                <Box
                    sx={{
                        p: 4,
                        textAlign: "center"
                    }}>
                    <Typography color="error">{vm.error}</Typography>
                </Box>
            ) : !vm.data || vm.data.rows.length === 0 ? (
                <Box
                    sx={{
                        p: 4,
                        textAlign: "center"
                    }}>
                    <Typography>{tr("No data yet.")}</Typography>
                </Box>
            ) : (
                <TreasuryMatrixTable
                    mode={vm.mode}
                    data={vm.data}
                    maxTotal={vm.maxTotal}
                    getBarColor={vm.getBarColor}
                    onRowClick={vm.handleRowClick}
                />
            )}
            <SnapshotDialog
                key={`snap-${vm.snapIsEdit ? vm.snapDate || 'edit' : 'new'}-${vm.snapOpen}`}
                open={vm.snapOpen}
                onClose={() => vm.setSnapOpen(false)}
                accounts={vm.snapAccounts}
                initialValues={vm.snapInitValues}
                initialDateISO={vm.snapIsEdit ? vm.snapDate : undefined}
                onSubmit={vm.onSnapshotSubmit}
            />
        </Box>
    );
}
