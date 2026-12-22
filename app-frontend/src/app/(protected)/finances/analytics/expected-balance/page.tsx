'use client';

import { formatDate } from '@/lib/ui/formatDateTime';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
    Alert, Box, Button, Card, CardContent, CardHeader, Chip,
    Divider, IconButton, Stack, Tooltip, Typography,
    useMediaQuery, useTheme,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LaunchIcon from '@mui/icons-material/Launch';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';

import { useExpectedBalance } from './useExpectedBalance';
import MobileExpectedBalanceView from './_components/MobileExpectedBalanceView';
import LoadingSpinner from '@/components/LoadingSpinner';

/* Page */

export default function ExpectedBalancePage() {
    const router = useRouter();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const {
        activeTeamId,
        currentYear,

        monthsPeriod, setMonthsPeriod,
        data, loading, err,

        finalPositive,
        budgetLink, ongoingLink, oneOffLink,
    } = useExpectedBalance();

    if (!activeTeamId) {
        return <Alert severity="info">{tr("No active team selected.")}</Alert>;
    }

    if (isMobile) {
        return (
            <MobileExpectedBalanceView
                monthsPeriod={monthsPeriod}
                setMonthsPeriod={setMonthsPeriod}
                data={data}
                loading={loading}
                err={err}
                finalPositive={finalPositive}
                budgetLink={budgetLink}
                ongoingLink={ongoingLink}
                oneOffLink={oneOffLink}
                currentYear={currentYear}
            />
        );
    }

    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: "auto",
                p: 2,
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: 1.5
            }}>
            {/* Header row (compact) */}
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    gap: 1,
                    mb: 0.5
                }}>
                <Button onClick={() => router.back()} startIcon={<ArrowBackIcon />} size="small">

                    {tr("Back")}
                </Button>
                <Typography component="h1" variant="body1" sx={{
                    fontWeight: 700
                }}>{tr("Expected balance")}</Typography>
                <Chip size="small" variant="outlined" label={data?.year ?? currentYear} />
                <Box sx={{
                    flex: 1
                }} />
                <Stack
                    direction="row"
                    sx={{
                        gap: 0.5,
                        alignItems: "center"
                    }}>
                    {[1, 3, 6, 9, 12].map(m => (
                        <Button
                            key={m}
                            size="small"
                            variant={monthsPeriod === m ? 'contained' : 'outlined'}
                            onClick={() => setMonthsPeriod(m as 1 | 3 | 6 | 9 | 12)}
                            sx={{ textTransform: 'none', minWidth: 36, px: 1 }}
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
                    {/* Row of small, dense cards (equal height) */}
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        sx={{
                            gap: 1.25,
                            alignItems: "stretch",

                            '& .MuiCard-root': {
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                            },

                            '& .MuiCardContent-root': {
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                            }
                        }}>
                        {/* Baseline */}
                        <Card variant="outlined">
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
                                <Box sx={{ mt: 'auto' }}>
                                    <RowCompact label={tr("Per-year available")} value={data.perYearAvailableFunds} strong />
                                </Box>
                            </CardContent>
                        </Card>

                        {/* Projections */}
                        <Card variant="outlined">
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
                                <Box sx={{ mt: 'auto' }}>
                                    <RowCompact
                                        label={tr("Expected")}
                                        value={data.expectedPerYearBalanceBeforeOneOff}
                                        strong
                                    />
                                </Box>
                            </CardContent>
                        </Card>

                        {/* One-offs */}
                        <Card variant="outlined">
                            <CardHeader
                                title={<Typography variant="subtitle2">{tr("One-offs")}</Typography>}
                                subheader={
                                    <Typography variant="caption" sx={{ opacity: 0.7 }}>

                                        {tr("Same period as above")}
                                    </Typography>
                                }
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

/* tiny UI helpers */

function RowCompact({
                        label,
                        value,
                        strong,
                        hint,
                    }: {
    label: string;
    value: number;
    strong?: boolean;
    hint?: string;
}) {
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
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                        {hint}
                    </Typography>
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
