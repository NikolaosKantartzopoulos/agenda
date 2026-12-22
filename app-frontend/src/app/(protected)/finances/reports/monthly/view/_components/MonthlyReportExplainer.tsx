'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Chip,
    Collapse,
    Divider,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Stack,
    Typography,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import SchemaOutlinedIcon from '@mui/icons-material/SchemaOutlined';

type SortablePolicies =
    | 'BUDGET_ONLY'
    | 'EVENLY_DISTRIBUTE_12M'
    | 'OCCURRENCE_MONTH'
    | 'IGNORE';

export type MonthlyReportExplainerProps = {
    /** e.g. 2024-01, 2024-06 */
    startMonth: string;
    endMonth: string;
    monthsCount: number;

    /** Policies as used when building the report */
    perYearIncome: SortablePolicies;
    oneOffIncome: SortablePolicies;
    perYearExpense: SortablePolicies;
    oneOffExpense: SortablePolicies;

    /** Controls visibility from parent (button toggles this) */
    open: boolean;
};

const LABELS: Record<SortablePolicies, string> = {
    get BUDGET_ONLY() { return tr("Use yearly budget (split evenly across months)"); },
    get EVENLY_DISTRIBUTE_12M() { return tr("Distribute actuals evenly across the selected window"); },
    get OCCURRENCE_MONTH() { return tr("Use actuals in the month they occurred"); },
    get IGNORE() { return tr("Ignore this bucket"); },
};

function CodeInline({ children }: { children: React.ReactNode }) {
    return (
        <Box
            component="span"
            sx={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                px: 0.5,
                py: 0.25,
                borderRadius: 0.75,
                bgcolor: 'action.hover',
                // Wrap on mobile, keep pre-like on sm+
                whiteSpace: { xs: 'normal', sm: 'pre' },
                wordBreak: 'break-word',
            }}
        >
            {children}
        </Box>
    );
}

function PolicyChip({ label }: { label: string }) {
    return (
        <Chip
            size="small"
            variant="outlined"
            label={label}
            sx={{
                mr: 1,
                mb: 1,
                maxWidth: '100%',
                '& .MuiChip-label': {
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    lineHeight: 1.2,
                },
            }}
        />
    );
}

function ruleFor(policy: SortablePolicies, kind: 'PER_YEAR' | 'ONE_OFF') {
    switch (policy) {
        case 'BUDGET_ONLY':
            return kind === 'PER_YEAR'
                ? tr("Per-year budget lines are split as (amountPlanned ÷ 12) into each month.")
                : tr("One-off budget lines: if a scheduled month exists, it’s assigned to that month; otherwise the amount is split evenly over 12 months.");
        case 'OCCURRENCE_MONTH':
            return tr("Only actual transactions are used, in the month they occurred (no budget fallback).");
        case 'EVENLY_DISTRIBUTE_12M':
            return tr("Actuals are summed over the selected window and divided by the number of months, applying the same amount to each month.");
        case 'IGNORE':
            return tr("This bucket is not included.");
    }
}

export default function MonthlyReportExplainer(props: MonthlyReportExplainerProps) {
    const {
        startMonth,
        endMonth,
        monthsCount,
        perYearIncome,
        oneOffIncome,
        perYearExpense,
        oneOffExpense,
        open,
    } = props;

    return (
        <Collapse in={open} unmountOnExit>
            <Box
                sx={{
                    width: '100%',
                    maxWidth: '100%',
                    overflowX: 'hidden', // prevent any horizontal scroll
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1.5,
                    p: 2,
                    bgcolor: 'background.paper',
                }}
            >
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                        alignItems: "center",
                        mb: 1
                    }}>
                    <InfoOutlinedIcon fontSize="small" />
                    <Typography
                        variant="subtitle2"
                        sx={{
                            fontWeight: 700,
                            wordBreak: 'break-word',
                            overflowWrap: 'anywhere'
                        }}>

                        {tr("How this report was built")}
                    </Typography>
                </Stack>

                <Typography
                    variant="body2"
                    sx={{ opacity: 0.85, mb: 1, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                >

                    {tr("Range:")} <b>{startMonth}</b> → <b>{endMonth}</b> &nbsp;(
                    {monthsCount} {monthsCount === 1 ? 'month' : 'months'})
                </Typography>

                <Divider sx={{ my: 1.5 }} />

                <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={{
                        flexWrap: "wrap",
                        mb: 1
                    }}>
                    <PolicyChip label={tr("Per-year income: {0}", [LABELS[perYearIncome]])} />
                    <PolicyChip label={tr("One-off income: {0}", [LABELS[oneOffIncome]])} />
                    <PolicyChip label={tr("Per-year expenses: {0}", [LABELS[perYearExpense]])} />
                    <PolicyChip label={tr("One-off expenses: {0}", [LABELS[oneOffExpense]])} />
                </Stack>

                <List dense disablePadding sx={{ width: '100%' }}>
                    <ListItem disableGutters sx={{ alignItems: 'flex-start', mb: 1 }}>
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.2 }}>
                            <SchemaOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography
                                    variant="body2"
                                    sx={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >
                                    <b>{tr("Ongoing entries")}</b>  {tr("(frequency = ONGOING) are included from")} <i>{tr("actual transactions")}</i>  {tr("in the month they occur, when the (category, subcategory) exists in your ongoing budget set.")}
                                </Typography>
                            }
                            secondary={
                                <Typography
                                    variant="caption"
                                    sx={{ opacity: 0.8, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >

                                    {tr("Months with no ongoing transactions for a subcategory stay empty in the report.")}
                                </Typography>
                            }
                        />
                    </ListItem>

                    <ListItem disableGutters sx={{ alignItems: 'flex-start', mb: 1 }}>
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.2 }}>
                            <TimelineOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography
                                    variant="body2"
                                    sx={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >
                                    <b>{tr("Per-year entries")}</b>  {tr("behavior:")} {ruleFor(perYearIncome, 'PER_YEAR')}
                                </Typography>
                            }
                            secondary={
                                <Typography
                                    variant="caption"
                                    sx={{ opacity: 0.8, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >

                                    {tr("Applies to income with frequency PER_YEAR when selected for income, and to expenses with frequency PER_YEAR when selected for expenses.")}
                                </Typography>
                            }
                        />
                    </ListItem>

                    <ListItem disableGutters sx={{ alignItems: 'flex-start', mb: 1 }}>
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.2 }}>
                            <TimelineOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography
                                    variant="body2"
                                    sx={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >
                                    <b>{tr("One-off entries")}</b>  {tr("behavior:")} {ruleFor(oneOffIncome, 'ONE_OFF')}
                                </Typography>
                            }
                            secondary={
                                <Typography
                                    variant="caption"
                                    sx={{ opacity: 0.8, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >

                                    {tr("Applies similarly for income vs. expenses based on the selected policies.")}
                                </Typography>
                            }
                        />
                    </ListItem>

                    <ListItem disableGutters sx={{ alignItems: 'flex-start', mb: 1 }}>
                        <ListItemIcon sx={{ minWidth: 28, mt: 0.2 }}>
                            <CalculateOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Typography
                                    variant="body2"
                                    sx={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                                >
                                    <b>{tr("Math details")}</b>
                                </Typography>
                            }
                            secondary={
                                <Box component="div" sx={{ mt: 0.5 }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            display: "block",
                                            opacity: 0.8,
                                            wordBreak: 'break-word',
                                            overflowWrap: 'anywhere'
                                        }}>
                                        • <b>{tr("Budget-only (per-year)")}</b>{tr(": per month share =")}{' '}
                                        <CodeInline>{tr("amountPlanned ÷ 12")}</CodeInline>.
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            display: "block",
                                            opacity: 0.8,
                                            wordBreak: 'break-word',
                                            overflowWrap: 'anywhere'
                                        }}>
                                        • <b>{tr("Evenly distribute")}</b>{tr(": per month share =")}{' '}
                                        <CodeInline>{tr("sum(actuals within range) ÷")} {monthsCount}</CodeInline>.
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            display: "block",
                                            opacity: 0.8,
                                            wordBreak: 'break-word',
                                            overflowWrap: 'anywhere'
                                        }}>
                                        • <b>{tr("Occurrence month")}</b>{tr(": month total =")}{' '}
                                        <CodeInline>{tr("sum(actuals that occurred in that month)")}</CodeInline>.
                                    </Typography>
                                </Box>
                            }
                            slotProps={{
                                secondary: { component: 'div' }
                            }}
                        />
                    </ListItem>
                </List>

                <Divider sx={{ my: 1.5 }} />

                <Typography
                    variant="caption"
                    sx={{ opacity: 0.75, wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                >

                    {tr("Note: If a budget-only policy is selected for any bucket, a yearly budget must exist for all years in the selected range; otherwise the backend returns a guarded error indicating the missing years.")}
                </Typography>
            </Box>
        </Collapse>
    );
}
