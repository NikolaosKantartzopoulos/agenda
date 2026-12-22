'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert, Box, Button, Card, CardContent, CardHeader, Chip,
    Divider, IconButton, Stack, Tooltip, Typography
} from '@mui/material';
import LaunchIcon from '@mui/icons-material/Launch';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';

import type { ExpectedBalanceResponse } from '../useExpectedBalance';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function MobileExpectedBalanceView({
                                                      monthsPeriod, setMonthsPeriod,
                                                      data, loading, err,
                                                      finalPositive,
                                                      budgetLink, ongoingLink, oneOffLink,
                                                      currentYear,
                                                  }: {
    monthsPeriod: 1|3|6|9|12;
    setMonthsPeriod: (member: 1|3|6|9|12) => void;
    data: ExpectedBalanceResponse | null;
    loading: boolean;
    err: string | null;
    finalPositive: boolean;
    budgetLink: string;
    ongoingLink: string;
    oneOffLink: string;
    currentYear: number;
}) {
    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: 'auto',
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
            }}
        >
            {/* Compact header: title + month ranges on one row */}
            <Stack
                direction="row"
                sx={{
                    alignItems: 'center',
                    gap: 1,
                    width: '100%',
                }}
            >
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        flexShrink: 0,
                    }}
                >

                    {tr("Expected balance")}
                </Typography>
                <Chip size="small" variant="outlined" label={data?.year ?? currentYear} sx={{ flexShrink: 0 }} />
                <Box sx={{ flex: 1, minWidth: 0 }} />
                <Stack
                    direction="row"
                    sx={{
                        gap: 0.5,
                        alignItems: 'center',
                        flex: '1 1 auto',
                        minWidth: 0,
                        justifyContent: 'flex-end',
                        '& > *': { flex: '1 1 0', minWidth: 0, maxWidth: 48 },
                    }}
                >
                    {[1, 3, 6, 9, 12].map((m) => (
                        <Button
                            key={m}
                            size="small"
                            variant={monthsPeriod === m ? 'contained' : 'outlined'}
                            onClick={() => setMonthsPeriod(m as 1 | 3 | 6 | 9 | 12)}
                            sx={{
                                textTransform: 'none',
                                minWidth: 0,
                                px: 0.5,
                                height: 28,
                                fontSize: '0.7rem',
                            }}
                        >
                            {m}{tr("m")}
                        </Button>
                    ))}
                </Stack>
            </Stack>
            {loading ? (
                <LoadingSpinner />
            ) : err ? (
                <Alert severity="error">{err}</Alert>
            ) : !data ? (
                <Alert severity="info">{tr("No data")}</Alert>
            ) : (
                <>
                    {/* Stack cards vertically, full width on mobile */}
                    <Stack sx={{
                        gap: 1.25
                    }}>
                        {/* Baseline */}
                        <Card variant="outlined" sx={{ width: '100%' }}>
                            <CardHeader
                                title={<Typography variant="subtitle2">{tr("Baseline")}</Typography>}
                                subheader={
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>

                                        {tr("From")} {data.year}  {tr("budget")}
                                    </Typography>
                                }
                                action={
                                    <Tooltip title={tr("Open yearly budget")}>
                                        <IconButton size="small" href={budgetLink} target="_blank" rel="noreferrer">
                                            <LaunchIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                }
                                sx={{ pb: 0 }}
                            />
                            <CardContent sx={{ pt: 1.25 }}>
                                <RowCompact label={tr("Per-year income")} value={data.perYearIncome} />
                                <RowCompact label={tr("Per-year expenses")} value={data.perYearExpenses} />
                                <Divider sx={{ my: 0.75 }} />
                                <RowCompact label={tr("Per-year available")} value={data.perYearAvailableFunds} strong />
                            </CardContent>
                        </Card>

                        {/* Projections */}
                        <Card variant="outlined" sx={{ width: '100%' }}>
                            <CardHeader
                                title={<Typography variant="subtitle2">{tr("Projections")}</Typography>}
                                subheader={
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                        {data.monthsPeriod}  {tr("mo •")} {formatDate(data.fromDate)} → {formatDate(data.toDate)}
                                    </Typography>
                                }
                                action={
                                    <Tooltip title={tr("Open ongoing transactions (period)")}>
                                        <IconButton size="small" href={ongoingLink} target="_blank" rel="noreferrer">
                                            <LaunchIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                }
                                sx={{ pb: 0 }}
                            />
                            <CardContent sx={{ pt: 1.25 }}>
                                <RowCompact
                                    label={tr("Projected ongoing")}
                                    value={data.projectedNonFixedExpensesAnnualized}
                                    hint={tr("derived from period")}
                                />
                                <Divider sx={{ my: 0.75 }} />
                                <RowCompact label={tr("Expected")} value={data.expectedPerYearBalanceBeforeOneOff} strong />
                            </CardContent>
                        </Card>

                        {/* One-offs */}
                        <Card variant="outlined" sx={{ width: '100%' }}>
                            <CardHeader
                                title={<Typography variant="subtitle2">{tr("One-offs")}</Typography>}
                                subheader={<Typography variant="caption" sx={{ opacity: 0.7 }}>{tr("Same period as above")}</Typography>}
                                action={
                                    <Tooltip title={tr("Open one-off transactions (period)")}>
                                        <IconButton size="small" href={oneOffLink} target="_blank" rel="noreferrer">
                                            <LaunchIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                }
                                sx={{ pb: 0 }}
                            />
                            <CardContent sx={{ pt: 1.25 }}>
                                <RowCompact label={tr("One-off expenses")} value={data.oneOffExpenses} />
                            </CardContent>
                        </Card>
                    </Stack>

                    {/* Final stripe */}
                    <Card
                        variant="outlined"
                        sx={{
                            borderColor: finalPositive ? 'success.main' : 'error.main',
                            bgcolor: finalPositive ? 'success.light' : 'error.light',
                            width: '100%',
                        }}
                    >
                        <CardContent sx={{ py: 1.25 }}>
                            <Stack
                                direction="row"
                                sx={{
                                    alignItems: "center",
                                    justifyContent: "space-between"
                                }}>
                                <Stack
                                    direction="row"
                                    sx={{
                                        alignItems: "center",
                                        gap: 1
                                    }}>
                                    {finalPositive ? (
                                        <CheckCircleOutlinedIcon fontSize="small" color="success" />
                                    ) : (
                                        <ErrorOutlinedIcon fontSize="small" color="error" />
                                    )}
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 700,
                                            color: "text.primary"
                                        }}>

                                        {tr("Expected final (per-year)")}
                                    </Typography>
                                </Stack>
                                <Chip
                                    size="small"
                                    variant="filled"
                                    color={finalPositive ? 'success' : 'error'}
                                    label={formatMoney(data.expectedPerYearFinalBalance)}
                                />
                            </Stack>
                            <Typography variant="caption" sx={{ opacity: 0.7 }}>

                                {tr("Per-year available − projected non-fixed − one-offs")}
                            </Typography>
                        </CardContent>
                    </Card>
                </>
            )}
        </Box>
    );
}

/* local tiny helpers */

function RowCompact({
                        label, value, strong, hint,
                    }: { label: string; value: number; strong?: boolean; hint?: string }) {
    return (
        <Stack
            direction="row"
            sx={{
                alignItems: "center",
                justifyContent: "space-between",
                my: 0.25
            }}>
            <Box>
                <Typography variant={strong ? 'body1' : 'body2'} sx={{
                    fontWeight: strong ? 700 : 500
                }}>
                    {label}
                </Typography>
                {hint ? (
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>{hint}</Typography>
                ) : null}
            </Box>
            <Typography variant={strong ? 'subtitle2' : 'body2'} sx={{
                fontWeight: 700
            }}>
                {formatMoney(value)}
            </Typography>
        </Stack>
    );
}

function formatMoney(num: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 2,
        }).format(num);
    } catch {
        return `${(num ?? 0).toFixed(2)}`;
    }
}
