'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    createTreasuryAccount,
    createTreasurySnapshotBulk,
    createTreasurySnapshotBulkOverwrite,
    deleteTreasuryAccount,
    deleteTreasurySnapshotsOfDate,
    fetchTreasuryMatrixByDates,
    fetchTreasuryYearlyAverages,
    listTreasuryAccounts,
    listTreasurySnapshotsOfDate,
    patchTreasuryAccount,
} from '../../_api/treasury-client';
import type {
    BulkSnapshotPayload,
    TreasuryAccountDto,
    TreasuryMatrixDto,
    TreasuryUuid,
    UpsertTreasuryAccountRequest,
} from '../../_types/treasury-types';

export type {
    BulkSnapshotPayload,
    TreasuryAccountDto,
    TreasuryMatrixDto,
    TreasuryMatrixMode,
    TreasuryMatrixColumnMeta,
    TreasuryMatrixRow,
    TreasuryUuid,
    UpsertTreasuryAccountRequest,
    UUID,
} from '../../_types/treasury-types';

export function useTreasuryLogic(teamId: TreasuryUuid | null) {
    const guard = React.useCallback(() => {
        if (!teamId) throw new Error(tr("No active teamId"));
    }, [teamId]);

    const [accounts, setAccounts] = React.useState<TreasuryAccountDto[] | null>(null);
    const [loadingAccounts, setLoadingAccounts] = React.useState<boolean>(!!teamId);
    const [accountsError, setAccountsError] = React.useState<string | null>(null);

    const listAccounts = React.useCallback(async (): Promise<TreasuryAccountDto[]> => {
        guard();
        return listTreasuryAccounts();
    }, [guard]);

    const refreshAccounts = React.useCallback(async () => {
        if (!teamId) return;
        setLoadingAccounts(true);
        setAccountsError(null);
        try {
            const rows = await listAccounts();
            setAccounts(rows);
        } catch (e: unknown) {
            setAccountsError(e instanceof Error ? e.message : tr("Failed to load accounts"));
            setAccounts(null);
        } finally {
            setLoadingAccounts(false);
        }
    }, [teamId, listAccounts]);

    React.useEffect(() => {
        if (teamId) void refreshAccounts();
        else {
            setAccounts(null);
            setLoadingAccounts(false);
            setAccountsError(null);
        }
    }, [teamId, refreshAccounts]);

    const createAccount = React.useCallback(
        async (
            payload: Required<Pick<UpsertTreasuryAccountRequest, 'displayName'>> &
                Pick<UpsertTreasuryAccountRequest, 'ownerUsername'>
        ) => {
            guard();
            const created = await createTreasuryAccount(payload);
            await refreshAccounts();
            return created;
        },
        [guard, refreshAccounts]
    );

    const patchAccount = React.useCallback(
        async (accountId: TreasuryUuid, payload: UpsertTreasuryAccountRequest) => {
            guard();
            const updated = await patchTreasuryAccount(accountId, payload);
            await refreshAccounts();
            return updated;
        },
        [guard, refreshAccounts]
    );

    const deleteAccount = React.useCallback(
        async (accountId: TreasuryUuid) => {
            guard();
            await deleteTreasuryAccount(accountId);
            await refreshAccounts();
            return true;
        },
        [guard, refreshAccounts]
    );

    const fetchMatrixByDates = React.useCallback(
        async (opts?: { from?: string; to?: string }): Promise<TreasuryMatrixDto> => {
            guard();
            return fetchTreasuryMatrixByDates(opts);
        },
        [guard]
    );

    const fetchYearlyAverages = React.useCallback(async (): Promise<TreasuryMatrixDto> => {
        guard();
        return fetchTreasuryYearlyAverages();
    }, [guard]);

    const createSnapshotBulk = React.useCallback(
        async (payload: BulkSnapshotPayload) => {
            guard();
            await createTreasurySnapshotBulk(payload);
            return true;
        },
        [guard]
    );

    const listSnapshotsOfDate = React.useCallback(
        async (dateISO: string) => {
            guard();
            return listTreasurySnapshotsOfDate(dateISO);
        },
        [guard]
    );

    const deleteSnapshotsOfDate = React.useCallback(
        async (dateISO: string) => {
            guard();
            await deleteTreasurySnapshotsOfDate(dateISO);
            return true;
        },
        [guard]
    );

    const prefillLatestValues = React.useCallback(
        (accs: TreasuryAccountDto[], matrix: TreasuryMatrixDto): Record<TreasuryUuid, number> => {
            const out: Record<TreasuryUuid, number> = {};
            accs.forEach((a) => {
                out[a.accountId] = 0;
            });
            if (matrix.mode === 'DATES' && matrix.rows.length > 0) {
                const latest = matrix.rows[matrix.rows.length - 1];
                matrix.columns.forEach((col) => {
                    const value = latest.valuesByAccount[col.accountId];
                    out[col.accountId] = typeof value === 'number' ? value : 0;
                });
            }
            return out;
        },
        []
    );

    const fetchLatestValuesMap = React.useCallback(async (): Promise<Record<TreasuryUuid, number>> => {
        const matrix = await fetchMatrixByDates();
        return prefillLatestValues(accounts ?? [], matrix);
    }, [fetchMatrixByDates, accounts, prefillLatestValues]);

    async function createSnapshot(
        dateIso: string,
        entries: { accountId: string; amount: number }[],
        opts?: { overwrite?: boolean; originalDateIso?: string | null }
    ) {
        guard();
        await createTreasurySnapshotBulkOverwrite(
            {
                referencesSnapshotDate: dateIso,
                originalSnapshotDate: opts?.originalDateIso ?? null,
                items: entries,
            },
            !!opts?.overwrite
        );
    }

    return {
        teamId,
        accounts,
        loadingAccounts,
        accountsError,
        listAccounts,
        refreshAccounts,
        prefillLatestValues,
        createAccount,
        patchAccount,
        deleteAccount,
        fetchMatrixByDates,
        fetchYearlyAverages,
        createSnapshotBulk,
        listSnapshotsOfDate,
        deleteSnapshotsOfDate,
        fetchLatestValuesMap,
        createSnapshot,
    };
}
