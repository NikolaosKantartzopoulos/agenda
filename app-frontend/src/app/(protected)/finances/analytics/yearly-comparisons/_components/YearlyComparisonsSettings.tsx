'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import {
    Box, Button, Divider, FormControlLabel, IconButton, Popover, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup,
    Tooltip, Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import CloseIcon from '@mui/icons-material/Close';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useI18n } from '@/i18n/I18nProvider';
import { chartMonthShortLabels } from '@/i18n/formatters';
import { translate as tr } from '@/i18n/translate';
import {
    DEFAULT_AVERAGE_MONTHS, FULL_YEAR_MONTH_RANGE, type AverageMonthsByYear, type ComparisonMonthRange,
} from '../_utils/yearly-expenses';

const MONTH_COUNTS = Array.from({ length: DEFAULT_AVERAGE_MONTHS }, (_, index) => index + 1);

type Props = {
    subtitle: string;
    selectedYears: number[];
    yearActionsDisabled: boolean;
    onSelectAllYears: () => void;
    onClearYears: () => void;
    showCategoryInfo: boolean;
    onShowCategoryInfoChange: (value: boolean) => void;
    hideDecimals: boolean;
    onHideDecimalsChange: (value: boolean) => void;
    hideMonthColumns: boolean;
    onHideMonthColumnsChange: (value: boolean) => void;
    categoryTotalsOnly: boolean;
    onCategoryTotalsOnlyChange: (value: boolean) => void;
    averageMonthsByYear: AverageMonthsByYear;
    isFullYear: boolean;
    monthRange: ComparisonMonthRange;
    onMonthRangeChange: (range: ComparisonMonthRange) => void;
    onAverageMonthsChange: (year: number, months: number) => void;
    onAutoCalculate: () => void;
    autoCalculating: boolean;
    autoCalculateFailed: boolean;
    onDownload: () => void;
    downloadDisabled: boolean;
};

export default function YearlyComparisonsSettings({
    subtitle, selectedYears, yearActionsDisabled, onSelectAllYears, onClearYears,
    showCategoryInfo, onShowCategoryInfoChange, hideDecimals, onHideDecimalsChange,
    hideMonthColumns, onHideMonthColumnsChange,
    categoryTotalsOnly, onCategoryTotalsOnlyChange,
    averageMonthsByYear, isFullYear, monthRange, onMonthRangeChange, onAverageMonthsChange,
    onAutoCalculate, autoCalculating, autoCalculateFailed,
    onDownload, downloadDisabled,
}: Props) {
    const id = useId();
    const { locale } = useI18n();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const close = () => setAnchor(null);
    const { startMonth, endMonth } = monthRange;
    const monthOptions = chartMonthShortLabels(locale).map((month, index) => (
        <option key={index + 1} value={index + 1}>{month}</option>
    ));

    return (
        <>
            <Tooltip title={tr("Settings")}>
                <IconButton
                    size="small"
                    aria-label={tr("Settings")}
                    aria-haspopup="dialog"
                    aria-controls={anchor ? id : undefined}
                    aria-expanded={Boolean(anchor)}
                    onClick={(event) => setAnchor(event.currentTarget)}
                >
                    <SettingsOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Popover
                open={Boolean(anchor)}
                anchorEl={anchor}
                onClose={close}
                disableScrollLock
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        id,
                        role: 'dialog',
                        'aria-labelledby': `${id}-title`,
                        sx: {
                            width: 380,
                            maxWidth: 'calc(100% - 32px)',
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 3,
                        },
                    },
                }}
            >
                <Box sx={{ px: 2, py: 1.25, bgcolor: 'action.hover' }}>
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography id={`${id}-title`} variant="subtitle1" component="h2" sx={{ fontWeight: 700 }}>
                            {tr("Settings")}
                        </Typography>
                        <IconButton size="small" aria-label={tr("Close")} onClick={close} sx={{ flexShrink: 0 }}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                    <Typography variant="caption" color="text.secondary"
                        sx={{ display: { xs: 'block', md: 'none' }, mt: 0.5, lineHeight: 1.4 }}>
                        {subtitle}
                    </Typography>
                </Box>
                <Divider />
                <Stack spacing={2} sx={{ p: 2 }}>
                    <Box role="group" aria-labelledby={`${id}-years`}
                        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 0.5 }}>
                        <Typography id={`${id}-years`} variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {tr("Years")}
                        </Typography>
                        <Box sx={{
                            display: 'flex', flexWrap: 'wrap', gap: 0.5,
                            '& .MuiButton-root': { whiteSpace: 'normal', overflowWrap: 'anywhere' },
                        }}>
                            <Button size="small" disabled={yearActionsDisabled} onClick={onSelectAllYears}>
                                {tr("Select all")}
                            </Button>
                            <Button size="small" color="inherit"
                                disabled={yearActionsDisabled || selectedYears.length === 0} onClick={onClearYears}>
                                {tr("Clear")}
                            </Button>
                        </Box>
                    </Box>
                    <Stack role="group" aria-labelledby={`${id}-month-range`} spacing={0.75}>
                        <Typography id={`${id}-month-range`} variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {tr("Months")}
                        </Typography>
                        <Box sx={{
                            display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr)) auto',
                            alignItems: 'center', gap: 1, pt: 0.5,
                        }}>
                            <TextField id={`${id}-start-month`} label={tr("From")} select size="small"
                                value={startMonth} slotProps={{ select: { native: true } }}
                                onChange={(event) => {
                                    const start = Number(event.target.value);
                                    onMonthRangeChange({ startMonth: start, endMonth: Math.max(start, endMonth) });
                                }}>
                                {monthOptions}
                            </TextField>
                            <TextField id={`${id}-end-month`} label={tr("To")} select size="small"
                                value={endMonth} slotProps={{ select: { native: true } }}
                                onChange={(event) => {
                                    const end = Number(event.target.value);
                                    onMonthRangeChange({ startMonth: Math.min(startMonth, end), endMonth: end });
                                }}>
                                {monthOptions}
                            </TextField>
                            <Tooltip title={tr("Show all months")}>
                                <span>
                                    <IconButton size="small" aria-label={tr("Show all months")} disabled={isFullYear}
                                        onClick={() => onMonthRangeChange(FULL_YEAR_MONTH_RANGE)}>
                                        <RestartAltOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </span>
                            </Tooltip>
                        </Box>
                    </Stack>
                    <Stack spacing={0.75}>
                        <Typography id={`${id}-chart-view`} variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {tr("Chart view")}
                        </Typography>
                        <ToggleButtonGroup
                            exclusive fullWidth size="small" color="primary"
                            value={showCategoryInfo ? 'category' : 'totals'}
                            aria-labelledby={`${id}-chart-view`}
                            onChange={(_, value: 'category' | 'totals' | null) => {
                                if (value) onShowCategoryInfoChange(value === 'category');
                            }}
                            sx={{
                                '& .MuiToggleButton-root': {
                                    minWidth: 0,
                                    minHeight: 38,
                                    textTransform: 'none',
                                    overflowWrap: 'anywhere',
                                    '&.Mui-selected': { fontWeight: 700 },
                                },
                            }}
                        >
                            <ToggleButton value="totals">{tr("Totals")}</ToggleButton>
                            <ToggleButton value="category">{tr("Per category")}</ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                    <FormControlLabel
                        label={tr("Hide decimals")}
                        labelPlacement="start"
                        control={<Switch size="small" checked={hideDecimals}
                            onChange={(_, checked) => onHideDecimalsChange(checked)} />}
                        sx={{ mx: 0, justifyContent: 'space-between', gap: 1 }}
                    />
                    <FormControlLabel
                        label={tr("Hide month columns")}
                        labelPlacement="start"
                        control={<Switch size="small" checked={hideMonthColumns}
                            onChange={(_, checked) => onHideMonthColumnsChange(checked)} />}
                        sx={{ mx: 0, justifyContent: 'space-between', gap: 1 }}
                    />
                    <FormControlLabel
                        label={tr("Totals only")}
                        labelPlacement="start"
                        control={<Switch size="small" checked={categoryTotalsOnly}
                            onChange={(_, checked) => onCategoryTotalsOnlyChange(checked)} />}
                        sx={{ mx: 0, justifyContent: 'space-between', gap: 1 }}
                    />
                    <Stack component="section" aria-labelledby={`${id}-averages`} spacing={1.25}
                        sx={{ p: 1.5, borderRadius: 2, bgcolor: 'action.hover' }}>
                        <Typography id={`${id}-averages`} variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {tr("Months for ongoing expense averages")}
                        </Typography>
                        {!isFullYear && (
                            <Typography variant="caption" color="text.secondary">
                                {tr("These settings apply to full-year averages.")}
                            </Typography>
                        )}
                        {selectedYears.length ? (
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 88px), 1fr))',
                                gap: 1.25,
                                pt: 0.5,
                            }}>
                                {[...selectedYears].sort((a, b) => b - a).map((year) => (
                                    <TextField
                                        key={year}
                                        id={`${id}-months-${year}`}
                                        label={year}
                                        select size="small"
                                        value={averageMonthsByYear[year] ?? DEFAULT_AVERAGE_MONTHS}
                                        onChange={(event) => onAverageMonthsChange(year, Number(event.target.value))}
                                        disabled={autoCalculating}
                                        slotProps={{ select: { native: true } }}
                                        sx={{ minWidth: 0 }}
                                    >
                                        {MONTH_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
                                    </TextField>
                                ))}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                {tr("Select at least one year.")}
                            </Typography>
                        )}
                        <Button
                            size="small"
                            variant="outlined"
                            fullWidth
                            startIcon={<CalculateOutlinedIcon />}
                            onClick={onAutoCalculate}
                            loading={autoCalculating}
                            disabled={yearActionsDisabled || selectedYears.length === 0}
                            sx={{ minHeight: 36, whiteSpace: 'normal' }}
                        >
                            {tr("Auto-calculate")}
                        </Button>
                        {autoCalculateFailed && (
                            <Typography role="alert" variant="body2" color="error">
                                {tr("Could not auto-calculate month counts.")}
                            </Typography>
                        )}
                    </Stack>
                </Stack>
                <Divider />
                <Stack component="section" aria-labelledby={`${id}-export`} spacing={0.5} sx={{
                    px: 2,
                    py: 1.25,
                    '& .MuiButton-root': {
                        minHeight: 40,
                        justifyContent: 'flex-start',
                        textAlign: 'start',
                        whiteSpace: 'normal',
                        overflowWrap: 'anywhere',
                        '& .MuiButton-endIcon': { ml: 'auto', pl: 1 },
                    },
                }}>
                    <Typography id={`${id}-export`} variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {tr("Analysis and export")}
                    </Typography>
                    <Button size="small" variant="outlined" disabled={downloadDisabled}
                        startIcon={<FileDownloadOutlinedIcon />} onClick={onDownload}>
                        {tr("Download JSON")}
                    </Button>
                    <Button component={Link} size="small" href="/finances/analytics/yearly-comparisons/llm" onClick={close}
                        startIcon={<AutoFixHighOutlinedIcon />} endIcon={<ArrowForwardOutlinedIcon />}>
                        {tr("LLM analysis")}
                    </Button>
                </Stack>
            </Popover>
        </>
    );
}
