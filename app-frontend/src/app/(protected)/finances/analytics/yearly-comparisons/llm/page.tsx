'use client';

import * as React from 'react';
import Link from 'next/link';
import {
    Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import ContentPasteOutlinedIcon from '@mui/icons-material/ContentPasteOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesPageShell';
import { listTransactions } from '@/app/(protected)/finances/_api/transactions-api';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import LoadingSpinner from '@/components/LoadingSpinner';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import type {
    FinancialBudgetEntryContextDto,
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
} from '@/lib/api/v1/finances/finances-types';
import { splitIncomeExpenses } from '@/lib/logic-utils/utils/monthly-report-transforms';
import { DEFAULT_REPORT_POLICIES, useYearlyComparisons } from '../useYearlyComparisons';
import { downloadJson } from '../_utils/download-json';
import {
    safeJsonStringify,
    parseTxExportResponse,
    resolveTxExportRanges,
    resolveRequestedCategoryIds,
    resolveRequestedKinds,
    buildTxExportResult,
    buildYearlyComparisonPackage,
    buildTransactionLlmPackage,
    type YearlyComparisonPackage,
    buildTxExportPrompt,
    type TxExportResult,
} from '../_utils/yearly-comparison-llm';

function fallbackCopyToClipboard(text: string): boolean {
    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        return copied;
    } catch {
        return false;
    }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return fallbackCopyToClipboard(text);
        }
    }
    return fallbackCopyToClipboard(text);
}

export default function YearlyComparisonLlmPage() {
    const { categories, categoryById, subcategoryById, entryById } = useFinances();
    const { activeTeamId, budgetYears, selectedYears, reportsByYear, yearErrors, loadError, loadingList, loadingCharts } =
        useYearlyComparisons();
    const [analysisQuestion, setAnalysisQuestion] = React.useState('');
    const [chartDataMessage, setChartDataMessage] = React.useState<string | null>(null);

    const sortedSelectedYears = React.useMemo(() => [...selectedYears].sort((a, b) => a - b), [selectedYears]);
    const chartYears = React.useMemo(
        () => sortedSelectedYears.filter((year) => reportsByYear[year] != null),
        [reportsByYear, sortedSelectedYears],
    );
    const categoryExpenseRowsForExport = React.useMemo(() => {
        return chartYears.map((year) => {
            const report = reportsByYear[year]!;
            const { expenses } = splitIncomeExpenses(report.expenses);
            return {
                year,
                range: { startMonth: report.startMonth, endMonth: report.endMonth },
                rows: expenses.map((row) => ({
                    monthNumber: row.monthNumber,
                    monthName: row.monthName,
                    category: row.category,
                    subcategory: row.subcategory,
                    value: row.value,
                    transactionType: row.transactionType ?? null,
                })),
            };
        });
    }, [chartYears, reportsByYear]);

    const chartDataExport = React.useMemo(() => buildYearlyComparisonPackage({
        chartYears,
        selectedYears: sortedSelectedYears,
        question: analysisQuestion,
        categories,
        expenseRowsByYear: categoryExpenseRowsForExport,
        policies: DEFAULT_REPORT_POLICIES,
    }), [analysisQuestion, categories, categoryExpenseRowsForExport, chartYears, sortedSelectedYears]);

    const chartDataJson = React.useMemo(
        () => JSON.stringify(chartDataExport, null, 2),
        [chartDataExport]
    );
    const downloadChartData = React.useCallback(() => {
        const years = chartYears.length > 0 ? chartYears.join('-') : 'no-data';
        downloadJson(`yearly-comparisons-ai-${years}.json`, chartDataExport);
        setChartDataMessage(tr("AI comparison package downloaded."));
    }, [chartDataExport, chartYears]);

    const loading = loadingList || loadingCharts;

    return (
        <FinancesPageShell title={tr("LLM analysis")} maxWidth={960}>
            <Stack spacing={2.5}>
                <Box>
                    <Button component={Link} href="/finances/analytics/yearly-comparisons" startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none' }}>
                        {tr("Yearly Comparisons")}
                    </Button>
                </Box>
                {!activeTeamId && <Alert severity="info">{tr("No active team selected.")}</Alert>}
                {loadError && <Alert severity="warning">{loadError}</Alert>}
                {Object.keys(yearErrors).length > 0 && (
                    <Alert severity="error">
                        {tr("Some years could not be loaded")}
                        <Stack component="ul" sx={{ my: 0, pl: 2 }}>
                            {Object.entries(yearErrors).map(([year, message]) => (
                                <Typography key={year} component="li" variant="body2">{year}: {message}</Typography>
                            ))}
                        </Stack>
                    </Alert>
                )}
                {loading && <LoadingSpinner />}
                {activeTeamId && !loading && !loadError && budgetYears.length === 0 && (
                    <Alert severity="info">{tr("No yearly budgets found for this team. Create one from Yearly Budgets in the menu.")}</Alert>
                )}
                {activeTeamId && !loading && budgetYears.length > 0 && selectedYears.size === 0 && (
                    <Alert severity="info">{tr("Select at least one year.")}</Alert>
                )}
                {activeTeamId && !loading && chartYears.length > 0 && (
                    <>
                        <Typography variant="body2" color="text.secondary">
                            {tr("Years")}{' · '}{chartYears.join(', ')}
                        </Typography>
                        <YearlyComparisonDataStep
                            question={analysisQuestion}
                            onQuestionChange={setAnalysisQuestion}
                            chartDataJson={chartDataJson}
                            onDownload={downloadChartData}
                            onStatus={setChartDataMessage}
                        />
                        <YearlyComparisonTxExportStep
                            key={activeTeamId}
                            comparisonContext={chartDataExport}
                            activeTeamId={activeTeamId}
                            chartYears={chartYears}
                            selectedYears={sortedSelectedYears}
                            categories={categories}
                            categoryById={categoryById}
                            subcategoryById={subcategoryById}
                            entryById={entryById}
                        />
                    </>
                )}
            </Stack>
            <Snackbar
                open={chartDataMessage != null}
                autoHideDuration={1800}
                message={chartDataMessage}
                onClose={() => setChartDataMessage(null)}
            />
        </FinancesPageShell>
    );
}

function YearlyComparisonDataStep({
    question,
    onQuestionChange,
    chartDataJson,
    onDownload,
    onStatus,
}: {
    question: string;
    onQuestionChange: (value: string) => void;
    chartDataJson: string;
    onDownload: () => void;
    onStatus: (message: string | null) => void;
}) {
    const [copied, setCopied] = React.useState(false);

    React.useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopyPackage = React.useCallback(async () => {
        const ok = await copyTextToClipboard(chartDataJson);
        setCopied(ok);
        onStatus(ok ? tr("LLM comparison package copied.") : tr("Could not copy comparison package."));
    }, [chartDataJson, onStatus]);

    return (
        <Stack component="section" spacing={2} aria-labelledby="comparison-data">
            <Typography id="comparison-data" component="h2" variant="h6">
                {tr("Step 1: Compare yearly data")}
            </Typography>
            <Alert severity="info">
                <Stack spacing={0.5}>
                    <Typography variant="body2">
                        <strong>1.</strong>  {tr("Use Copy for AI and paste it into your AI chat.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>2.</strong>  {tr("The AI compares completed months by default. Add an optional focus below.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>3.</strong>  {tr("If details are needed, paste the AI response into step 2: Tx details.")}
                    </Typography>
                </Stack>
            </Alert>

            <TextField
                label={tr("What would you like to investigate? (optional)")}
                placeholder={tr("e.g. Compare April–July and explain the increase in travel costs")}
                value={question}
                onChange={event => onQuestionChange(event.target.value)}
                multiline minRows={2} fullWidth
            />
            <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>{tr("Preview AI package")}</AccordionSummary>
                <AccordionDetails>
                    <Box component="pre" sx={{ whiteSpace: 'pre-wrap', overflow: 'auto', maxHeight: 320, fontSize: '0.75rem' }}>
                        {chartDataJson}
                    </Box>
                </AccordionDetails>
            </Accordion>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon />} onClick={onDownload}>

                    {tr("Download AI package")}
                </Button>
                <Button
                    variant="contained"
                    startIcon={<ContentCopyOutlinedIcon />}
                    onClick={() => void handleCopyPackage()}
                >
                    {copied ? tr("Copied") : tr("Copy for AI")}
                </Button>
            </Stack>
        </Stack>
    );
}

function YearlyComparisonTxExportStep({
    comparisonContext,
    activeTeamId,
    chartYears,
    selectedYears,
    categories,
    categoryById,
    subcategoryById,
    entryById,
}: {
    comparisonContext: YearlyComparisonPackage;
    activeTeamId: string;
    chartYears: number[];
    selectedYears: number[];
    categories: FinancialCategoryContextDto[];
    categoryById: Record<string, FinancialCategoryContextDto>;
    subcategoryById: Record<string, FinancialSubcategoryContextDto>;
    entryById: Record<string, FinancialBudgetEntryContextDto>;
}) {
    const [requestText, setRequestText] = React.useState('');
    const [copied, setCopied] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
    const [hasError, setHasError] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [result, setResult] = React.useState<TxExportResult | null>(null);
    const requestVersion = React.useRef(0);
    const promptText = React.useMemo(
        () => buildTxExportPrompt({ selectedYears, chartYears, categories }),
        [categories, chartYears, selectedYears]
    );

    React.useEffect(() => () => { requestVersion.current++; }, []);

    React.useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopyPrompt = React.useCallback(async () => {
        const ok = await copyTextToClipboard(promptText);
        setHasError(!ok);
        setCopied(ok);
        setStatusMessage(ok ? tr("Helper prompt copied. Use it only if you need the LLM to create a transaction request JSON.") : tr("Could not copy helper prompt."));
    }, [promptText]);

    const handlePasteRequest = React.useCallback(async () => {
        try {
            const text = await navigator.clipboard.readText();
            setRequestText(text);
            setResult(null);
            setHasError(false);
            setStatusMessage(tr("AI response pasted."));
        } catch {
            setHasError(true);
            setStatusMessage(tr("Could not read clipboard. Paste into the text field."));
        }
    }, []);

    const handleGenerate = React.useCallback(async () => {
        if (!activeTeamId) return;
        const version = ++requestVersion.current;
        setLoading(true);
        setResult(null);
        setStatusMessage(null);
        setHasError(false);

        try {
            const req = parseTxExportResponse(requestText);
            const ranges = resolveTxExportRanges(req);
            const categoryIds = resolveRequestedCategoryIds(req, categories);
            const transactionKinds = resolveRequestedKinds(req);
            const rowsByKind = await Promise.all(
                transactionKinds.map(async (kind) => ({ kind, rows: await listTransactions(kind) }))
            );
            if (version !== requestVersion.current) return;
            const nextResult = buildTxExportResult({
                req,
                rowsByKind,
                categoryIds,
                ranges,
                transactionKinds,
                categoryById,
                subcategoryById,
                entryById,
            });
            setResult(nextResult);
            setStatusMessage(tr("Ready: {0} transactions, €{1}.", [nextResult.totals.count, Math.round(nextResult.totals.amount).toLocaleString(intlLocale())]));
        } catch (e: unknown) {
            if (version !== requestVersion.current) return;
            setHasError(true);
            setStatusMessage((e as Error)?.message || tr("Could not build transaction export."));
        } finally {
            if (version === requestVersion.current) setLoading(false);
        }
    }, [activeTeamId, categories, categoryById, entryById, requestText, subcategoryById]);

    const detailsPackage = React.useMemo(() => result
        ? buildTransactionLlmPackage(result, comparisonContext)
        : null, [comparisonContext, result]);

    const handleCopyDetails = React.useCallback(async () => {
        if (!detailsPackage) return;
        const ok = await copyTextToClipboard(safeJsonStringify(detailsPackage));
        setHasError(!ok);
        setStatusMessage(ok ? tr("Details and continuation instructions copied for AI.") : tr("Could not copy details. Download the AI package instead."));
    }, [detailsPackage]);

    const handleDownload = React.useCallback(() => {
        if (!result) return;
        const firstRange = result.resolved.ranges[0];
        const lastRange = result.resolved.ranges[result.resolved.ranges.length - 1] ?? firstRange;
        const name = `yearly-comparisons-transactions-${firstRange?.dateFrom ?? 'from'}-${lastRange?.dateTo ?? 'to'}.json`;
        downloadJson(name, detailsPackage);
    }, [detailsPackage, result]);

    return (
        <Stack component="section" spacing={2} aria-labelledby="transaction-details">
            <Typography id="transaction-details" component="h2" variant="h6">
                {tr("Step 2: Export transaction details")}
            </Typography>
            <Alert severity="info">
                <Stack spacing={0.5}>
                    <Typography variant="body2">
                        <strong>1.</strong>  {tr("Paste the entire AI response or its follow-up JSON. JSON code blocks are accepted.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>2.</strong>  {tr("Use Build details to load the requested transactions.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>3.</strong>  {tr("Use Copy details for AI and paste it into your AI chat. Context and instructions are included.")}
                    </Typography>
                </Stack>
            </Alert>
            <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>{tr("Need a follow-up request? (optional)")}</AccordionSummary>
                <AccordionDetails>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<ContentCopyOutlinedIcon />}
                        onClick={() => void handleCopyPrompt()}
                    >
                        {copied ? tr("Copied") : tr("Copy helper prompt")}
                    </Button>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>

                        {tr("Optional fallback: use this only when you do not already have a follow-up JSON from step 1.")}
                    </Typography>
                    <Box
                        component="pre"
                        sx={{
                            whiteSpace: 'pre-wrap',
                            overflow: 'auto',
                            maxHeight: 220,
                            mt: 1,
                            p: 1.25,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                            bgcolor: 'background.default',
                            fontSize: '0.75rem',
                        }}
                    >
                        {promptText}
                    </Box>
                </AccordionDetails>
            </Accordion>

            <TextField
                value={requestText}
                onChange={(e) => {
                    setRequestText(e.target.value);
                    setResult(null);
                    setStatusMessage(null);
                    setHasError(false);
                }}
                label={tr("AI response or follow-up JSON")}
                placeholder='{"categories":[{"name":"Διακοπές"}],"ranges":[{"label":"2026 Apr-Jul","dateFrom":"2026-04-01","dateTo":"2026-07-31"}]}'
                minRows={8}
                multiline
                fullWidth
                disabled={loading}
                slotProps={{
                    input: {
                        sx: {
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
                        },
                    },
                }}
            />

            {statusMessage && (
                <Alert severity={hasError ? 'warning' : result ? 'success' : 'info'}>
                    {statusMessage}
                </Alert>
            )}

            {result && (
                <Box
                    component="pre"
                    sx={{
                        whiteSpace: 'pre-wrap',
                        overflow: 'auto',
                        maxHeight: 180,
                        p: 1.25,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        bgcolor: 'background.default',
                        fontSize: '0.75rem',
                    }}
                >
                    {safeJsonStringify({
                        resolved: result.resolved,
                        totals: result.totals,
                        sample: result.transactions.slice(0, 3),
                    })}
                </Box>
            )}
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                <Button
                    variant="outlined"
                    startIcon={<ContentPasteOutlinedIcon />}
                    onClick={() => void handlePasteRequest()}
                    disabled={loading}
                >

                    {tr("Paste AI response")}
                </Button>
                <Button
                    variant="contained"
                    onClick={() => void handleGenerate()}
                    disabled={loading || !requestText.trim()}
                >
                    {loading ? tr("Loading…") : tr("Build details")}
                </Button>
                <Button variant="contained" startIcon={<ContentCopyOutlinedIcon />}
                    onClick={() => void handleCopyDetails()} disabled={loading || !result}>

                    {tr("Copy details for AI")}
                </Button>
                <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<FileDownloadOutlinedIcon />}
                    onClick={handleDownload}
                    disabled={loading || !result}
                >

                    {tr("Download AI package")}
                </Button>
            </Stack>
        </Stack>
    );
}
