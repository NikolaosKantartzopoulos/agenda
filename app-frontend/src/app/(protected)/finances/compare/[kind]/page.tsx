'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useSearchParams, useParams, useRouter } from 'next/navigation';
import {
    Box,
    Alert,
    Typography,
    Stack,
    Button,
    ButtonGroup,
    ToggleButtonGroup,
    ToggleButton
} from '@mui/material';
import { useMeContext } from '@/contexts/me-context';
import { getCompareReport } from '@/app/(protected)/finances/_api/analytics-api';
import CompareBarChart from '@/app/(protected)/finances/transactions/_components/CompareBarChart';
import CategorySourcesListMui from '@/app/(protected)/finances/transactions/_components/CategorySourcesListMui';
import useCompareSelection, { CompareRow } from '@/app/(protected)/finances/_hooks/useCompareSelection';
import LoadingSpinner from '@/components/LoadingSpinner';

import { compareDateRange } from '../compareDateRange';

type Kind = 'ongoing' | 'per-year' | 'one-off';

type SortBy = 'expected' | 'ratio';

export default function ComparePage() {
    const router = useRouter();
    const { activeTeamId } = useMeContext();
    const { kind: rawKind } = useParams<{ kind: string }>();
    const kind: Kind | null = (['ongoing', 'per-year', 'one-off'] as const).includes(rawKind as Kind)
        ? (rawKind as Kind)
        : null;

    const sp = useSearchParams();

// defaults
    const defaults = React.useMemo(() => compareDateRange(6), []);

    // read from URL
    const fromDate = sp.get('fromDate') ?? defaults.fromDate;
    const toDate = sp.get('toDate') ?? defaults.toDate;
    const orderParam = (sp.get('order') as SortBy) ?? 'expected';
    const sortBy: SortBy = orderParam === 'ratio' ? 'ratio' : 'expected';

    // quick months
    const setMonthsRange = React.useCallback((months: number) => {
        const range = compareDateRange(months);
        const qs = new URLSearchParams(sp.toString());
        qs.set('fromDate', range.fromDate);
        qs.set('toDate', range.toDate);
        // preserve order param
        if (!qs.get('order')) qs.set('order', sortBy);
        router.push(`/finances/compare/${kind}?${qs.toString()}`);
    }, [router, sp, kind, sortBy]);

    // order setter
    const setOrder = React.useCallback((next: SortBy) => {
        const qs = new URLSearchParams(sp.toString());
        qs.set('order', next);
        // keep dates
        if (!qs.get('fromDate')) qs.set('fromDate', fromDate);
        if (!qs.get('toDate')) qs.set('toDate', toDate);
        router.push(`/finances/compare/${kind}?${qs.toString()}`);
    }, [router, sp, kind, fromDate, toDate]);

    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [rows, setRows] = React.useState<CompareRow[]>([]);

    React.useEffect(() => {
        if (!activeTeamId || !kind) return;

        const ac = new AbortController();
        (async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await getCompareReport(kind, fromDate, toDate, { signal: ac.signal });
                setRows(data);
            } catch (e: any) {
                if (e?.name === 'AbortError') return;
                setError(e?.message ?? tr("Failed to load comparison"));
            } finally {
                setLoading(false);
            }
        })();

        return () => ac.abort();
    }, [activeTeamId, kind, fromDate, toDate]);

    const {
        filteredRows,
        selectedNameMap,
        toggleNameKey,
    } = useCompareSelection(rows);

    const rangeLabel = React.useMemo(() => {
        if (!fromDate && !toDate) return '';
        const start = new Date(fromDate || toDate);
        const end = new Date(toDate || fromDate);
        const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
        return tr("From: {0}  –  To: {1}  ({2} days)", [formatDate(fromDate) || '—', formatDate(toDate) || '—', days]);
    }, [fromDate, toDate]);

    if (!kind) return (
        <Box sx={{
            p: 2
        }}><Alert severity="error">{tr("Invalid compare type.")}</Alert></Box>
    );
    if (!activeTeamId) return (
        <Box sx={{
            p: 2
        }}><Alert severity="info">{tr("No active team selected.")}</Alert></Box>
    );
    if (loading) {
        return <LoadingSpinner centered sx={{ p: 4 }} />;
    }
    if (error) return (
        <Box sx={{
            p: 2
        }}><Alert severity="error">{error}</Alert></Box>
    );

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: "auto",
                p: 2,
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: 1
            }}>
            {/* Header */}
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: "space-between",
                    gap: 1
                }}>
                {/*<Typography variant="body1" sx={{*/}
                {/*    fontWeight: 700*/}
                {/*}}>*/}
                {/*    Compare {kind === 'per-year' ? 'Per-year' : kind === 'one-off' ? 'One-off' : 'Ongoing'}*/}
                {/*</Typography>*/}

                <Stack
                    direction="row"
                    sx={{
                        gap: 1,
                        alignItems: "stretch",
                        flexWrap: "nowrap",
                        width: "100%",
                    }}>
                    {/* Quick ranges (months) */}
                    <ButtonGroup
                        size="small"
                        variant="outlined"
                        aria-label={tr("quick month ranges")}
                        sx={{
                            flex: "1 1 auto",
                            minWidth: 0,
                            "& .MuiButtonGroup-grouped": { height: 32, minHeight: 32, py: 0 },
                        }}
                    >
                        {[1, 3, 6, 9, 12].map((m) => (
                            <Button
                                key={m}
                                onClick={() => setMonthsRange(m)}
                                variant={isActiveMonths(m, fromDate, toDate) ? 'contained' : 'outlined'}
                                sx={{ flex: 1, minWidth: 0, px: 0.5 }}
                            >
                                {m}
                            </Button>
                        ))}
                    </ButtonGroup>

                    {/* Sort order */}
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={sortBy}
                        onChange={(_, val) => val && setOrder(val)}
                        aria-label={tr("sort order")}
                        sx={{
                            flex: "0 0 auto",
                            "& .MuiToggleButton-root": { height: 32, minHeight: 32, py: 0 },
                        }}
                    >
                        <ToggleButton value="expected" aria-label={tr("sort by expected")}>{tr("Expected")}</ToggleButton>
                        <ToggleButton value="ratio" aria-label={tr("sort by ratio")}>{tr("Ratio")}</ToggleButton>
                    </ToggleButtonGroup>
                </Stack>
            </Stack>
            {/* Range label */}
            <Typography variant="body2" sx={{ opacity: 0.7, mt: -1 }}>
                {rangeLabel}
            </Typography>
            {/* Chart */}
            <CompareBarChart rows={filteredRows} sortBy={sortBy} />
            {/* The list below */}
            <CategorySourcesListMui
                rows={rows as any}
                sortBy={sortBy}
                fromDate={fromDate}
                toDate={toDate}
                selected={selectedNameMap}
                onToggle={toggleNameKey}
            />
        </Box>
    );


    function isActiveMonths(months: number, fromDate: string, toDate: string) {
        const range = compareDateRange(months);
        return fromDate === range.fromDate && toDate === range.toDate;
    }
}
