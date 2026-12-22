'use client';

import { format } from 'date-fns';
import { formatDate } from '@/lib/ui/formatDateTime';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';

import {
    Alert,
    Box,
    Paper,
    Stack,
    Typography,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    alpha,
} from '@mui/material';

import { useMeContext } from '@/contexts/me-context';
import { getTargets } from '../../_api/targets-client';
import type { TargetDto } from '../../_types/targets-types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';

function isLookbackDays(value: unknown): value is 7 | 30 {
    return value === 7 || value === 30;
}

type TargetStats = {
    target: TargetDto;
    expected: number;
    successes: number;
    failures: number;
    successRate: number;
    history: boolean[];
};

/* helpers */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Reliable local YYYY-MM-DD */
function getLocalIso(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

function startOfLocalDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getRange(lookbackDays: number) {
    const today = startOfLocalDay(new Date());
    const from = new Date(today);
    from.setDate(today.getDate() - (lookbackDays - 1));

    return {
        from,
        to: today,
        fromIso: getLocalIso(from),
        toIso: getLocalIso(today),
        days: lookbackDays
    };
}

function parseIsoDate(iso: string): Date {
    // Append time to ensure it parses as local date, not UTC midnight
    return startOfLocalDay(new Date(iso + 'T00:00:00'));
}

function getDaysInRange(from: Date, to: Date): string[] {
    const days: string[] = [];
    const curr = new Date(from);
    while (curr <= to) {
        days.push(getLocalIso(curr));
        curr.setDate(curr.getDate() + 1);
    }
    return days;
}

function maxDate(a: Date, b: Date): Date { return a > b ? a : b; }

function diffDaysInclusive(from: Date, to: Date): number {
    return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY) + 1;
}

function computeTargetStats(targets: TargetDto[], lookbackDays: number): {
    stats: TargetStats[];
    totalExpected: number;
    totalSuccesses: number;
    totalFailures: number;
    successRateOverall: number;
} {
    const { from: globalFrom, to: globalTo } = getRange(lookbackDays);
    const allDaysInWindow = getDaysInRange(globalFrom, globalTo);

    const dailyTargets = targets.filter(t => t.period === 'DAILY');

    const stats: TargetStats[] = dailyTargets
        .map((t) => {
            const successSet = new Set(t.successDates ?? []);
            const datesInGlobalWindow = (t.successDates ?? []).filter((iso) => {
                const d = parseIsoDate(iso);
                return d >= globalFrom && d <= globalTo;
            });

            const history = allDaysInWindow.map(iso => successSet.has(iso));
            const successes = new Set(datesInGlobalWindow).size;

            const earliestIso = [...datesInGlobalWindow].sort()[0];
            const effectiveFrom = earliestIso ? maxDate(globalFrom, parseIsoDate(earliestIso)) : null;

            const expected = effectiveFrom ? diffDaysInclusive(effectiveFrom, globalTo) : 0;
            const failures = Math.max(0, expected - successes);
            const successRate = expected > 0 ? (successes / expected) * 100 : 100;

            return { target: t, expected, successes, failures, successRate, history };
        })
        // Hide entries with zero completions
        .filter(s => s.successes > 0);

    stats.sort((a, b) => b.successes - a.successes);

    const totalExpected = stats.reduce((acc, s) => acc + s.expected, 0);
    const totalSuccesses = stats.reduce((acc, s) => acc + s.successes, 0);
    const totalFailures = Math.max(0, totalExpected - totalSuccesses);
    const successRateOverall = totalExpected > 0 ? (totalSuccesses / totalExpected) * 100 : 0;

    return { stats, totalExpected, totalSuccesses, totalFailures, successRateOverall };
}

/* UI Components */

const Sparkline = ({ history }: { history: boolean[] }) => (
    <Stack direction="row" spacing={0.5} sx={{ height: 24, alignItems: 'flex-end' }}>
        {history.map((success, i) => (
            <Tooltip key={i} title={success ? tr("Achieved") : tr("No Data")} arrow>
                <Box
                    sx={{
                        flex: 1,
                        height: success ? '100%' : '20%',
                        bgcolor: success ? 'success.main' : 'grey.200',
                        borderRadius: '2px',
                        minWidth: '4px',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: success ? 'success.dark' : 'grey.400' }
                    }}
                />
            </Tooltip>
        ))}
    </Stack>
);

/* Page */

export default function DailyTargetsReportPage() {
    const router = useRouter();
    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();
    const [lookback, setLookback] = useStoredJsonPreference<7 | 30>(
        PREF_KEYS.targetsReportsLastMonthLookback,
        30,
        isLookbackDays,
    );
    const [targets, setTargets] = React.useState<TargetDto[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;
    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username;

    React.useEffect(() => {
        if (!isLoaded || !hasContext) {
            if (isLoaded) setLoading(false);
            return;
        }
        const load = async () => {
            setLoading(true);
            try {
                // Fetch using local range to ensure Today is included
                const { fromIso } = getRange(lookback);
                const data = await getTargets(teamId!, username!, { dateFrom: fromIso });
                setTargets(data);
            } catch (e: any) {
                setError(e?.message ?? tr("Failed to load report"));
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, [isLoaded, hasContext, teamId, username, lookback]);

    const { stats, totalExpected, totalSuccesses, totalFailures, successRateOverall } =
        React.useMemo(() => computeTargetStats(targets, lookback), [targets, lookback]);

    const { fromIso, toIso } = React.useMemo(() => getRange(lookback), [lookback]);

    if (loading) return <LoadingSpinner centered sx={{ minHeight: '50vh' }} />;

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: 4, maxWidth: 900, mx: 'auto' }}>
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    mb: 4,
                    gap: 1
                }}>
                <Box>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: "800",
                            letterSpacing: "-0.5px"
                        }}>{tr("Daily Habits")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("Tracking")} <strong>{formatDate(fromIso)}</strong>  {tr("to")} <strong>{formatDate(toIso)}</strong>
                    </Typography>
                </Box>
                <ToggleButtonGroup
                    value={lookback}
                    exclusive
                    onChange={(_, val) => val && setLookback(val)}
                    size="small"
                >
                    <ToggleButton value={7} sx={{ px: 2, fontWeight: 600 }}>{tr("7D")}</ToggleButton>
                    <ToggleButton value={30} sx={{ px: 2, fontWeight: 600 }}>{tr("30D")}</ToggleButton>
                </ToggleButtonGroup>
            </Stack>
            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
            <Paper sx={{ p: 4, mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }} elevation={0}>
                <Stack direction="row" spacing={4} divider={<Box sx={{ width: 1, height: { xs: '1px', sm: 'auto' } }} />}>
                    <Box sx={{ flex: 1 }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: "800",
                                color: "primary.main"
                            }}>{successRateOverall.toFixed(1)}%</Typography>
                    </Box>
                    <Stack direction="row" spacing={4} sx={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Box sx={{
                            textAlign: "center"
                        }}>
                            <Typography
                                variant="body1"
                                sx={{
                                    fontWeight: "700",
                                    color: "success.main"
                                }}>{totalSuccesses}</Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    fontWeight: "600"
                                }}>{tr("CHECKS")}</Typography>
                        </Box>
                        <Box sx={{
                            textAlign: "center"
                        }}>
                            <Typography
                                variant="body1"
                                sx={{
                                    fontWeight: "700",
                                    color: "error.light"
                                }}>{totalFailures}</Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    fontWeight: "600"
                                }}>{tr("MISSED")}</Typography>
                        </Box>
                    </Stack>
                </Stack>
            </Paper>
            <Stack spacing={2.5}>
                {stats.length === 0 && !loading && (
                    <Typography
                        variant="body1"
                        sx={{
                            color: "text.secondary",
                            textAlign: "center",
                            py: 4
                        }}>

                        {tr("No active daily goals with completions found for this period.")}
                    </Typography>
                )}
                {stats.map(({ target, expected, successes, failures, successRate, history }) => (
                    <Paper
                        key={target.id}
                        onClick={() => router.push(`/targets/${target.id}`)}
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                                borderColor: 'primary.main',
                                transform: 'translateY(-2px)',
                                boxShadow: `0 4px 20px ${alpha('#000', 0.08)}`,
                                bgcolor: alpha('#1976d2', 0.01)
                            }
                        }}
                        elevation={0}
                    >
                        <Stack
                            direction="row"
                            sx={{
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                mb: 2
                            }}>
                            <Box>
                                <Stack
                                    direction="row"
                                    spacing={1.5}
                                    sx={{
                                        alignItems: "center",
                                        mb: 1
                                    }}>
                                    <Typography variant="body1">{target.emoji || '🎯'}</Typography>
                                    <Typography variant="body1" sx={{
                                        fontWeight: "700"
                                    }}>{target.description}</Typography>
                                </Stack>
                                <Typography variant="caption" sx={{
                                    color: "text.secondary"
                                }}>
                                    <strong>{successes}</strong>  {tr("successes in the last")} {expected}  {tr("days active")}
                                </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                                <Typography variant="body1" color={successRate > 80 ? 'success.main' : 'text.primary'} sx={{
                                    fontWeight: "800"
                                }}>
                                    {successRate.toFixed(0)}%
                                </Typography>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "text.secondary",
                                        display: 'block'
                                    }}>{tr("Score")}</Typography>
                            </Box>
                        </Stack>

                        <Box sx={{ mt: 2 }}>
                            <Sparkline history={history} />
                        </Box>
                    </Paper>
                ))}
            </Stack>
        </Box>
    );
}
