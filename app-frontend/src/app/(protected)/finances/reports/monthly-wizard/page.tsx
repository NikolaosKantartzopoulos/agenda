'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Stack, Typography, Stepper, Step, StepLabel, Button, Paper, Divider, Alert, Chip } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import MonthsRangeChooser from '@/app/(protected)/finances/reports/monthly-wizard/_components/MonthsRangeChooser';
import QuickRangeBar from '@/app/(protected)/finances/reports/monthly-wizard/_components/QuickRangeBar';
import { useMonthlyWizard, LABELS } from '@/app/(protected)/finances/reports/monthly-wizard/useMonthlyWizard';
import MobileWizardView from '@/app/(protected)/finances/reports/monthly-wizard/_components/MobileWizardView';

export default function MonthlyWizardPage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const {
        // state/derived
        steps, activeStep, setActiveStep,
        state, setState,
        last12, monthsInRange,
        canNext, fmtRange,
        // actions
        goQuick, handleSubmit, resetAll,
        // misc
        submitting, error, setError, activeTeamId,
    } = useMonthlyWizard();

    if (isMobile) {
        return (
            <MobileWizardView
                steps={steps}
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                state={state}
                setState={setState}
                last12={last12}
                LABELS={LABELS}
                monthsInRange={monthsInRange}
                canNext={canNext}
                fmtRange={fmtRange}
                goQuick={goQuick}
                handleSubmit={handleSubmit}
                submitting={submitting}
                error={error}
                activeTeamId={activeTeamId}
                resetAll={resetAll}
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
                gap: 1
            }}>
            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    mb: 2
                }}>
                <Typography
                    component="h1"
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        mr: 2,
                        flexGrow: 1
                    }}>

                    {tr("Monthly Report Wizard")}
                </Typography>

                <QuickRangeBar
                    disabled={!activeTeamId}
                    onQuick={goQuick}
                />
            </Stack>
            {!activeTeamId && <Alert severity="info">{tr("Select a team to proceed.")}</Alert>}
            <Stepper activeStep={activeStep} alternativeLabel>
                {steps.map((s) => (<Step key={s}><StepLabel>{s}</StepLabel></Step>))}
            </Stepper>
            <Paper variant="outlined" sx={{ p: 2, minHeight: 320, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                {activeStep === 0 && (
                    <Stack sx={{
                        gap: 1
                    }}>
                        <Typography variant="subtitle2" sx={{
                            fontWeight: 700
                        }}>{tr("Step 1: Choose a month range (inclusive)")}</Typography>
                        <MonthsRangeChooser
                            label={tr("Last 12 full months")}
                            months={last12}
                            start={state.startMonth}
                            end={state.endMonth}
                            onChange={(nextStart, nextEnd) => {
                                setState((prev: any) => ({ ...prev, startMonth: nextStart, endMonth: nextEnd ?? nextStart }));
                            }}
                        />
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>{fmtRange()}</Typography>
                    </Stack>
                )}

                {activeStep === 1 && (
                    <PolicyRadio
                        title={tr("Step 2: How would you like to handle per-year income?")}
                        value={state.perYearIncome}
                        onChange={(v) => setState((s: any) => ({ ...s, perYearIncome: v }))}
                        options={['BUDGET_ONLY', 'OCCURRENCE_MONTH', 'IGNORE']}
                        labels={LABELS.perYearIncome}
                    />
                )}

                {activeStep === 2 && (
                    <PolicyRadio
                        title={tr("Step 3: How would you like to handle one-off income?")}
                        value={state.oneOffIncome}
                        onChange={(v) => setState((s: any) => ({ ...s, oneOffIncome: v }))}
                        options={['EVENLY_DISTRIBUTE_12M', 'OCCURRENCE_MONTH', 'IGNORE']}
                        labels={LABELS.oneOffIncome}
                    />
                )}

                {activeStep === 3 && (
                    <PolicyRadio
                        title={tr("Step 4: How would you like to handle per-year expenses?")}
                        value={state.perYearExpense}
                        onChange={(v) => setState((s: any) => ({ ...s, perYearExpense: v }))}
                        options={['BUDGET_ONLY', 'EVENLY_DISTRIBUTE_12M', 'OCCURRENCE_MONTH', 'IGNORE']}
                        labels={LABELS.perYearExpense}
                    />
                )}

                {activeStep === 4 && (
                    <PolicyRadio
                        title={tr("Step 5: How would you like to handle one-off expenses?")}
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
                        }}>{tr("Step 6: Review & Generate")}</Typography>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Stack sx={{
                                gap: 1
                            }}>
                                <SummaryRow label={tr("Range")} value={fmtRange()} />
                                <Divider />
                                <SummaryRow label={tr("Per-year income")} value={LABELS.perYearIncome[state.perYearIncome] ?? state.perYearIncome} />
                                <SummaryRow label={tr("One-off income")} value={LABELS.oneOffIncome[state.oneOffIncome] ?? state.oneOffIncome} />
                                <SummaryRow label={tr("Per-year expenses")} value={LABELS.perYearExpense[state.perYearExpense] ?? state.perYearExpense} />
                                <SummaryRow label={tr("One-off expenses")} value={LABELS.oneOffExpense[state.oneOffExpense] ?? state.oneOffExpense} />
                            </Stack>
                        </Paper>

                        {error && <Alert severity="error">{error}</Alert>}

                        <Stack
                            direction="row"
                            sx={{
                                justifyContent: "flex-end",
                                gap: 1
                            }}>
                            <Button variant="contained" disabled={!activeTeamId || submitting} onClick={handleSubmit}>
                                {submitting ? tr("Generating…") : tr("Generate report")}
                            </Button>
                        </Stack>
                    </Stack>
                )}
            </Paper>
            <Stack
                direction="row"
                sx={{
                    justifyContent: "space-between",
                    mt: 2
                }}>
                <Button variant="text" disabled={activeStep === 0} onClick={() => setActiveStep(Math.max(0, activeStep - 1))}>

                    {tr("Back")}
                </Button>

                <Stack direction="row" sx={{
                    gap: 1
                }}>
                    <Button variant="outlined" color="secondary" onClick={resetAll}>

                        {tr("Reset")}
                    </Button>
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
    );
}

/* Local desktop-only helpers (unchanged API) */

function PolicyRadio({
                         title, value, onChange, options, labels,
                     }: {
    title: string;
    value: any;
    onChange: (value2: any) => void;
    options: any[];
    labels: Record<string, string>;
}) {
    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography
                variant="subtitle2"
                sx={{
                    fontWeight: 700,
                    mb: 1
                }}>{title}</Typography>
            <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>
                {options.map((opt) => (
                    <label key={opt} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                            type="radio"
                            checked={value === opt}
                            onChange={() => onChange(opt)}
                            style={{ accentColor: 'var(--mui-palette-primary-main)' }}
                        />
                        <Typography>{labels[opt] ?? opt}</Typography>
                    </label>
                ))}
            </div>
            {value === 'EVENLY_DISTRIBUTE_12M' && (
                <Typography variant="body2" sx={{ mt: 1, opacity: 0.7 }}>

                    {tr("We’ll sum all actuals within your selected range and divide by the number of months. That same monthly average will be applied to each month.")}
                </Typography>
            )}
        </Paper>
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
