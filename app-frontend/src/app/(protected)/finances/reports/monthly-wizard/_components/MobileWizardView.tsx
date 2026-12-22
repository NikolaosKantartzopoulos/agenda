'use client';

import { translate as tr } from '@/i18n/translate';



import * as React from 'react';
import {
    Box, Stack, Typography, Paper, Button, RadioGroup,
    FormControlLabel, Radio, Divider, Alert, Chip
} from '@mui/material';
import MonthsRangeChooser from '@/app/(protected)/finances/reports/monthly-wizard/_components/MonthsRangeChooser';
import QuickRangeBar from '@/app/(protected)/finances/reports/monthly-wizard/_components/QuickRangeBar';
import { Z_LOCAL_RAISED } from '@/lib/zIndex';
import type { MonthIso } from '@/lib/month-helpers';
import type { SortablePolicies } from '../useMonthlyWizard';

export default function MobileWizardView({
                                             steps,
                                             activeStep, setActiveStep,
                                             state, setState,
                                             last12, LABELS,
                                             monthsInRange,
                                             canNext,
                                             fmtRange,
                                             goQuick,
                                             handleSubmit,
                                             submitting,
                                             error,
                                             activeTeamId,
                                             resetAll,
                                         }: {
    steps: string[];
    activeStep: number;
    setActiveStep: (num: number) => void;
    state: {
        startMonth: string | null;
        endMonth: string | null;
        perYearIncome: SortablePolicies;
        oneOffIncome: SortablePolicies;
        perYearExpense: SortablePolicies;
        oneOffExpense: SortablePolicies;
    };
    setState: React.Dispatch<React.SetStateAction<any>>;
    last12: string[];
    LABELS: any;
    monthsInRange: string[];
    canNext: boolean;
    fmtRange: () => string;
    goQuick: (months: number) => void;
    handleSubmit: () => Promise<void>;
    submitting: boolean;
    error: string | null;
    activeTeamId?: string | null;
    resetAll: () => void;
}) {
    return (
        <Box
            sx={{
                maxWidth: 900,
                mx: 'auto',
                p: 2,
                // full viewport height so the footer can stick consistently
                minHeight: '100dvh',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
            }}
        >
            {/* Header + quick picks */}
            <Stack sx={{
                gap: 1
            }}>
                {/*<Typography variant="body1" sx={{*/}
                {/*    fontWeight: 700*/}
                {/*}}>Monthly Report Wizard</Typography>*/}
                <QuickRangeBar
                    disabled={!activeTeamId}
                    onQuick={goQuick}
                />
            </Stack>
            {!activeTeamId && <Alert severity="info">{tr("Select a team to proceed.")}</Alert>}
            {/* Step pill */}
            <Chip label={tr("Step {0} of {1}: {2}", [activeStep + 1, steps.length, steps[activeStep]])} variant="outlined" />
            {/* Scrollable content region */}
            <Box sx={{ flex: 1, minHeight: 0, display: 'grid' }}>
                <Paper
                    variant="outlined"
                    sx={{
                        p: 2,
                        display: 'grid',
                        gap: 1,
                        // allow the form content to scroll under the sticky footer if tall
                        overflow: 'auto',
                    }}
                >
                    {/* Steps (unchanged content) */}
                    {activeStep === 0 && (
                        <Stack sx={{
                            gap: 1
                        }}>
                            <Typography variant="subtitle2" sx={{
                                fontWeight: 700
                            }}>{tr("Choose a month range")}</Typography>
                            <MonthsRangeChooser
                                label={tr("Last 12 full months")}
                                months={last12 as MonthIso[]}
                                start={state.startMonth as MonthIso | null}
                                end={state.endMonth as MonthIso | null}
                                onChange={(nextStart, nextEnd) => {
                                    setState((prev: any) => ({ ...prev, startMonth: nextStart, endMonth: nextEnd ?? nextStart }));
                                }}
                            />
                            <Typography variant="body2" sx={{ opacity: 0.7 }}>{fmtRange()}</Typography>
                        </Stack>
                    )}

                    {activeStep === 1 && (
                        <RadioBlock
                            title={tr("Per-year income policy")}
                            value={state.perYearIncome}
                            onChange={(v) => setState((s: any) => ({ ...s, perYearIncome: v }))}
                            options={['BUDGET_ONLY', 'OCCURRENCE_MONTH', 'IGNORE']}
                            labels={LABELS.perYearIncome}
                        />
                    )}

                    {activeStep === 2 && (
                        <RadioBlock
                            title={tr("One-off income policy")}
                            value={state.oneOffIncome}
                            onChange={(v) => setState((s: any) => ({ ...s, oneOffIncome: v }))}
                            options={['EVENLY_DISTRIBUTE_12M', 'OCCURRENCE_MONTH', 'IGNORE']}
                            labels={LABELS.oneOffIncome}
                        />
                    )}

                    {activeStep === 3 && (
                        <RadioBlock
                            title={tr("Per-year expenses policy")}
                            value={state.perYearExpense}
                            onChange={(v) => setState((s: any) => ({ ...s, perYearExpense: v }))}
                            options={['BUDGET_ONLY', 'EVENLY_DISTRIBUTE_12M', 'OCCURRENCE_MONTH', 'IGNORE']}
                            labels={LABELS.perYearExpense}
                        />
                    )}

                    {activeStep === 4 && (
                        <RadioBlock
                            title={tr("One-off expenses policy")}
                            value={state.oneOffExpense}
                            onChange={(v) => setState((s: any) => ({ ...s, oneOffExpense: v }))}
                            options={['EVENLY_DISTRIBUTE_12M', 'OCCURRENCE_MONTH', 'IGNORE']}
                            labels={LABELS.oneOffExpense}
                        />
                    )}

                    {activeStep === 5 && (
                        <Stack sx={{
                            gap: 1
                        }}>
                            <Typography variant="subtitle2" sx={{
                                fontWeight: 700
                            }}>{tr("Review")}</Typography>
                            <Paper variant="outlined" sx={{ p: 2 }}>
                                <Stack sx={{
                                    gap: 1
                                }}>
                                    <SummaryRow label={tr("Range")} value={`${fmtRange()}`} />
                                    <Divider />
                                    <SummaryRow label={tr("Per-year income")} value={LABELS.perYearIncome[state.perYearIncome] ?? state.perYearIncome} />
                                    <SummaryRow label={tr("One-off income")} value={LABELS.oneOffIncome[state.oneOffIncome] ?? state.oneOffIncome} />
                                    <SummaryRow label={tr("Per-year expenses")} value={LABELS.perYearExpense[state.perYearExpense] ?? state.perYearExpense} />
                                    <SummaryRow label={tr("One-off expenses")} value={LABELS.oneOffExpense[state.oneOffExpense] ?? state.oneOffExpense} />
                                </Stack>
                            </Paper>
                            {error && <Alert severity="error">{error}</Alert>}
                            <Button variant="contained" disabled={!activeTeamId || submitting} onClick={handleSubmit}>
                                {submitting ? tr("Generating…") : tr("Generate report")}
                            </Button>
                        </Stack>
                    )}
                </Paper>
            </Box>
            {/* Sticky bottom nav — stays at same Y position */}
            <Box
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    bgcolor: 'background.paper',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    py: 1,
                    // iOS safe area
                    pb: 'calc(8px + env(safe-area-inset-bottom))',
                    zIndex: Z_LOCAL_RAISED,
                }}
            >
                <Stack
                    direction="row"
                    sx={{
                        justifyContent: "space-between",
                        alignItems: "center"
                    }}>
                    <Button
                        variant="text"
                        disabled={activeStep === 0}
                        onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
                    >

                        {tr("Back")}
                    </Button>

                    <Stack direction="row" sx={{
                        gap: 1
                    }}>
                        <Button variant="outlined" color="secondary" onClick={resetAll}>{tr("Reset")}</Button>
                        <Button
                            variant="contained"
                            disabled={!canNext || activeStep === steps.length - 1}
                            onClick={() => setActiveStep(Math.min(steps.length - 1, activeStep + 1))}
                        >

                            {tr("Next")}
                        </Button>
                    </Stack>
                </Stack>
            </Box>
        </Box>
    );
}

function RadioBlock({
                        title, value, onChange, options, labels,
                    }: {
    title: string;
    value: SortablePolicies;
    onChange: (value2: SortablePolicies) => void;
    options: SortablePolicies[];
    labels: Partial<Record<SortablePolicies, string>>;
}) {
    return (
        <Stack sx={{
            gap: 1
        }}>
            <Typography variant="subtitle2" sx={{
                fontWeight: 700
            }}>{title}</Typography>
            <RadioGroup value={value} onChange={(e) => onChange(e.target.value as SortablePolicies)}>
                {options.map(opt => (
                    <FormControlLabel key={opt} value={opt} control={<Radio />} label={labels[opt] ?? opt} />
                ))}
            </RadioGroup>
            {value === 'EVENLY_DISTRIBUTE_12M' && (
                <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.7 }}>

                    {tr("We’ll sum all actuals within your selected range and divide by the number of months. That same monthly average will be applied to each month.")}
                </Typography>
            )}
        </Stack>
    );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
    return (
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{
            gap: 1
        }}>
            <Typography sx={{ width: 220, fontWeight: 600 }}>{label}</Typography>
            <Typography sx={{ opacity: 0.85 }}>{value}</Typography>
        </Stack>
    );
}
