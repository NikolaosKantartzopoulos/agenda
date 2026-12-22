'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMeContext } from '@/contexts/me-context';
import {
    TreasuryAccountDto,
    TreasuryMatrixDto,
    useTreasuryLogic,
    UUID,
} from '@/app/(protected)/finances/treasury/_hooks/useTreasuryLogic';
import { barColorForTotal } from '../_utils/treasuryViewHelpers';
import useTreasuryViewMode from '../../_hooks/useTreasuryViewMode';

export default function useTreasuryViewPage() {
    const { activeTeamId } = useMeContext();
    const teamIdOrNull = activeTeamId ?? null;
    const {
        accounts,
        fetchMatrixByDates,
        fetchYearlyAverages,
        createSnapshot,
        fetchLatestValuesMap,
    } = useTreasuryLogic(teamIdOrNull);

    const [mode, setMode] = useTreasuryViewMode();
    const [data, setData] = React.useState<TreasuryMatrixDto | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    const [snapOpen, setSnapOpen] = React.useState(false);
    const [snapDate, setSnapDate] = React.useState('');
    const [snapIsEdit, setSnapIsEdit] = React.useState(false);
    const [snapAccounts, setSnapAccounts] = React.useState<TreasuryAccountDto[]>([]);
    const [snapInitValues, setSnapInitValues] = React.useState<Record<UUID, number>>({});

    const load = React.useCallback(async (signal: AbortSignal) => {
        if (!teamIdOrNull) return;
        setLoading(true);
        setError(null);
        try {
            const res = mode === 'DATES' ? await fetchMatrixByDates() : await fetchYearlyAverages();
            if (signal.aborted) return;
            res.rows.sort((a, b) => {
                if (mode === 'DATES') {
                    const da = a.keyDate ? new Date(a.keyDate).getTime() : 0;
                    const db = b.keyDate ? new Date(b.keyDate).getTime() : 0;
                    return db - da;
                }
                return (b.keyYear ?? 0) - (a.keyYear ?? 0);
            });
            setData(res);
        } catch (e: unknown) {
            if (signal.aborted) return;
            setError(e instanceof Error ? e.message : tr("Failed to load treasury data."));
        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [teamIdOrNull, mode, fetchMatrixByDates, fetchYearlyAverages]);

    React.useEffect(() => {
        if (!teamIdOrNull) return;

        const controller = new AbortController();
        void load(controller.signal);

        return () => controller.abort();
    }, [teamIdOrNull, load]);

    const handleRowClick = (row: TreasuryMatrixDto['rows'][number]) => {
        if (mode !== 'DATES' || !data) return;

        const rowAccounts: TreasuryAccountDto[] = data.columns.map((col) => ({
            accountId: col.accountId,
            teamId: data.teamId as unknown as UUID,
            displayName: col.displayName,
            currencyCode: col.currencyCode,
            ownerUsername: col.ownerUsername ?? null,
            ownerDisplayName: undefined,
            ownerPrimaryColorHex: col.ownerPrimaryColorHex ?? undefined,
        }));

        const initVals: Record<UUID, number> = {};
        for (const col of data.columns) {
            const v = row.valuesByAccount?.[col.accountId];
            initVals[col.accountId] = typeof v === 'number' ? v : 0;
        }

        setSnapAccounts(rowAccounts);
        setSnapInitValues(initVals);
        setSnapDate(row.keyDate || '');
        setSnapIsEdit(true);
        setSnapOpen(true);
    };

    const onOpenRecordSnapshot = React.useCallback(async () => {
        if (!teamIdOrNull || !accounts) return;
        const latest = await fetchLatestValuesMap();
        const seed: Record<UUID, number> = {};
        accounts.forEach((a) => {
            seed[a.accountId] = latest[a.accountId] ?? 0;
        });
        setSnapAccounts(accounts);
        setSnapInitValues(seed);
        setSnapDate('');
        setSnapIsEdit(false);
        setSnapOpen(true);
    }, [teamIdOrNull, accounts, fetchLatestValuesMap]);

    const maxTotal = React.useMemo(() => {
        if (!data?.rows?.length) return 0;
        return data.rows.reduce((m, r) => Math.max(m, Number(r.rowTotal ?? 0)), 0);
    }, [data]);

    const getBarColor = (val: number) => barColorForTotal(val, maxTotal);

    const onSnapshotSubmit = async (payload: { dateIso: string; entries: { accountId: UUID; amount: number }[] }) => {
        if (snapIsEdit) {
            await createSnapshot(payload.dateIso, payload.entries, {
                overwrite: true,
                originalDateIso: snapDate || null,
            });
        } else {
            await createSnapshot(payload.dateIso, payload.entries);
        }
        setSnapOpen(false);
        const controller = new AbortController();
        await load(controller.signal);
    };

    return {
        teamIdOrNull,
        mode,
        setMode,
        data,
        loading,
        error,
        snapOpen,
        setSnapOpen,
        snapDate,
        snapIsEdit,
        snapAccounts,
        snapInitValues,
        handleRowClick,
        onOpenRecordSnapshot,
        getBarColor,
        maxTotal,
        onSnapshotSubmit,
    };
}
