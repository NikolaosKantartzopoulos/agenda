'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useMeContext } from '@/contexts/me-context';
import { getUserAnalyticsReport } from '@/app/(protected)/finances/_api/analytics-api';
import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import type { UserSpendRow } from '@/lib/api/v1/finances/finances-types';

export type TxKind = 'ongoing' | 'per-year' | 'one-off';

function spendRowKey(row: UserSpendRow) {
    return `${row.username ?? tr("Common")}\u0000${row.categoryId}\u0000${row.subcategoryId}`;
}

function toISO(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export default function useUsersAnalyticsPage() {
    const router = useRouter();
    const sp = useSearchParams();
    const { activeTeamId, userContextData } = useMeContext();
    const { colorForUser, colorForCategory } = useFinancesUi();
    const { entries: financeEntries } = useFinances();

    const teamNameMap = React.useMemo(() => {
        const map = new Map<string, string>();
        for (const tm of userContextData?.currentTeam?.teamMembers ?? []) {
            if (tm?.username) map.set(tm.username, tm.displayName ?? tm.username);
        }
        return map;
    }, [userContextData]);

    const resolveName = React.useCallback(
        (u: string | null): string => {
            if (!u) return tr("Common");
            return teamNameMap.get(u) ?? u;
        },
        [teamNameMap]
    );

    const months = React.useMemo(() => {
        const n = Number(sp.get('months') ?? '6');
        return Number.isFinite(n) && n > 0 ? Math.floor(n) : 6;
    }, [sp]);

    const setMonths = React.useCallback((m: number) => {
        const qs = new URLSearchParams(sp.toString());
        qs.set('months', String(m));
        router.push(`/finances/analytics/users?${qs.toString()}`);
    }, [router, sp]);

    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [rows, setRows] = React.useState<UserSpendRow[]>([]);
    const [excludedRowKeys, setExcludedRowKeys] = React.useState<Set<string>>(() => new Set());
    const [focusUser, setFocusUser] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (!activeTeamId) return;
        const ac = new AbortController();
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getUserAnalyticsReport(months, { signal: ac.signal });
                setRows(data.rows ?? []);
                setExcludedRowKeys(new Set());
            } catch (e: unknown) {
                if (e instanceof Error && e.name === 'AbortError') return;
                setError(e instanceof Error ? e.message : tr("Failed to load user analytics"));
            } finally {
                setLoading(false);
            }
        })();
        return () => ac.abort();
    }, [activeTeamId, months]);

    const users = React.useMemo(() => {
        const map = new Map<string, number>();
        for (const row of rows) {
            const key = row.username ?? tr("Common");
            map.set(key, (map.get(key) ?? 0) + Number(row.amount || 0));
        }
        return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    }, [rows]);

    const allUserKeys = React.useMemo(() => users.map(([u]) => u), [users]);
    const [selectedUsers, setSelectedUsers] = React.useState<string[]>(allUserKeys);

    React.useEffect(() => {
        setSelectedUsers(allUserKeys);
    }, [allUserKeys.join('|')]);

    const toggleUser = React.useCallback((u: string) => {
        setSelectedUsers((prev) => (prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]));
    }, []);

    const selectNone = React.useCallback(() => setSelectedUsers([]), []);
    const selectAll = React.useCallback(() => setSelectedUsers(allUserKeys), [allUserKeys]);

    const filteredRows = React.useMemo(
        () => rows.filter((r) => selectedUsers.includes(r.username ?? tr("Common"))),
        [rows, selectedUsers]
    );

    const toggleRowIncluded = React.useCallback((row: UserSpendRow) => {
        const key = spendRowKey(row);
        setExcludedRowKeys((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    }, []);

    const isRowIncluded = React.useCallback(
        (row: UserSpendRow) => !excludedRowKeys.has(spendRowKey(row)),
        [excludedRowKeys]
    );

    const includedRows = React.useMemo(
        () => filteredRows.filter((r) => !excludedRowKeys.has(spendRowKey(r))),
        [filteredRows, excludedRowKeys]
    );

    const usersFilteredTotals = React.useMemo(() => {
        const map = new Map<string, number>();
        for (const row of filteredRows) {
            const key = row.username ?? tr("Common");
            map.set(key, (map.get(key) ?? 0) + Number(row.amount || 0));
        }
        return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    }, [filteredRows]);

    const includedUserTotals = React.useMemo(() => {
        const map = new Map<string, number>();
        for (const row of includedRows) {
            const key = row.username ?? tr("Common");
            map.set(key, (map.get(key) ?? 0) + Number(row.amount || 0));
        }
        return Array.from(map.entries())
            .filter(([, amount]) => amount > 0)
            .sort((a, b) => b[1] - a[1]);
    }, [includedRows]);

    const usersPie = React.useMemo(() => {
        const labels = includedUserTotals.map(([u]) => resolveName(u));
        const data = includedUserTotals.map(([, v]) => v);
        const colors = includedUserTotals.map(([u]) => colorForUser(u));
        return {
            labels,
            datasets: [{
                label: tr("Total spend (last {0} months)", [months]),
                data,
                backgroundColor: colors,
                borderColor: colors,
                borderWidth: 1,
            }],
        };
    }, [includedUserTotals, months, colorForUser, resolveName]);

    const pieOptions = React.useMemo(() => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom' as const },
            title: { display: true, text: tr("Total expenses by user") },
            tooltip: {
                callbacks: {
                    label: (ctx: { raw: unknown }) => ` €${Number(ctx.raw).toLocaleString(intlLocale())}`,
                },
            },
        },
    }), []);

    const focusedPie = React.useMemo(() => {
        if (!focusUser || !selectedUsers.includes(focusUser)) return null;
        const catMap = new Map<string, number>();
        for (const row of includedRows) {
            const uname = row.username ?? tr("Common");
            if (uname !== focusUser) continue;
            catMap.set(row.categoryName, (catMap.get(row.categoryName) ?? 0) + Number(row.amount || 0));
        }
        const labels = Array.from(catMap.keys());
        if (labels.length === 0) return null;
        const data = labels.map((k) => catMap.get(k) ?? 0);
        const catIdByName = new Map(includedRows.map((r) => [r.categoryName, r.categoryId]));
        const colors = labels.map((cat) => colorForCategory(catIdByName.get(cat)) ?? '#999');
        return {
            labels,
            datasets: [{
                label: tr("{0} – by category", [resolveName(focusUser)]),
                data,
                backgroundColor: colors,
                borderColor: colors,
                borderWidth: 1,
            }],
            total: data.reduce((a, b) => a + b, 0),
        };
    }, [includedRows, focusUser, selectedUsers, colorForCategory, resolveName]);

    const grouped = React.useMemo(() => {
        const byUser = new Map<string, UserSpendRow[]>();
        for (const row of filteredRows) {
            const key = row.username ?? tr("Common");
            (byUser.get(key) ?? byUser.set(key, []).get(key)!).push(row);
        }
        for (const [user, arr] of byUser.entries()) {
            arr.sort((a, b) => b.amount - a.amount);
            byUser.set(user, arr);
        }
        const order = new Map(usersFilteredTotals.map(([u], i) => [u, i]));
        return Array.from(byUser.entries()).sort(
            (a, b) => (order.get(a[0]) ?? 0) - (order.get(b[0]) ?? 0)
        );
    }, [filteredRows, usersFilteredTotals]);

    const inferKindFor = React.useCallback(
        (subcategoryId: string, username: string | null): TxKind => {
            const subEntries = financeEntries
                .filter((e) => e.subcategoryId === subcategoryId)
                .map((e) => ({
                    frequency: e.frequency,
                    username: e.budgetEntryTiedUserUsername ?? null,
                }));
            const preferFor = (u: string | null) => {
                const own = subEntries.filter((e) => e.username === u);
                const list = own.length ? own : subEntries;
                const has = (f: string) => list.some((e) => e.frequency === f);
                if (has('ONGOING')) return 'ongoing';
                if (has('PER_YEAR')) return 'per-year';
                if (has('ONE_OFF')) return 'one-off';
                return null;
            };
            return preferFor(username) ?? 'ongoing';
        },
        [financeEntries]
    );

    const goToTransactions = React.useCallback((row: UserSpendRow) => {
        const kind = inferKindFor(row.subcategoryId, row.username);
        const from = new Date();
        from.setMonth(from.getMonth() - months);
        const sp2 = new URLSearchParams();
        sp2.set('dateFrom', toISO(from));
        sp2.set('categoryId', row.categoryId);
        sp2.set('subcategoryId', row.subcategoryId);
        sp2.set('sortBy', 'date');
        sp2.set('sortDir', 'desc');
        router.push(`/finances/transactions/${kind}/all?${sp2.toString()}`);
    }, [inferKindFor, months, router]);

    return {
        activeTeamId,
        loading,
        error,
        months,
        setMonths,
        users,
        selectedUsers,
        toggleUser,
        selectNone,
        selectAll,
        focusUser,
        setFocusUser,
        usersPie,
        pieOptions,
        focusedPie,
        isRowIncluded,
        toggleRowIncluded,
        includedUserTotals,
        grouped,
        usersFilteredTotals,
        resolveName,
        colorForUser,
        colorForCategory,
        goToTransactions,
    };
}
