'use client';

import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { useEffect, useState } from 'react';
import {
    Box, Typography, Stack, Button, Paper, Divider, Chip, Checkbox,
    Dialog, DialogActions, DialogContent, DialogTitle, TextField,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Pie } from '@/components/AppChart';
import {
    Chart as ChartJS, ArcElement, Tooltip, Legend, Title,
} from 'chart.js';
import type useUsersAnalyticsPage from '../_hooks/useUsersAnalyticsPage';

ChartJS.register(ArcElement, Tooltip, Legend, Title);

type Vm = ReturnType<typeof useUsersAnalyticsPage>;

const RANGE_PRESETS = [
    { months: 1, get label() { return tr("1m"); } },
    { months: 3, get label() { return tr("3m"); } },
    { months: 6, get label() { return tr("6m"); } },
    { months: 9, get label() { return tr("9m"); } },
    { months: 12, get label() { return tr("12m"); } },
    { months: 18, get label() { return tr("18m"); } },
    { months: 24, get label() { return tr("2y"); } },
    { months: 36, get label() { return tr("3y"); } },
    { months: 60, get label() { return tr("5y"); } },
] as const;

const MIN_MONTHS = 1;
const MAX_MONTHS = 120;

function formatPercentOfTotal(amount: number, total: number) {
    if (!(total > 0)) return '—';
    return `${((amount / total) * 100).toLocaleString(intlLocale(), {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    })}%`;
}

function Swatch({ color = '#e0e0e0', shape = 'square', title }: {
    color?: string | null; shape?: 'square' | 'circle'; title?: string;
}) {
    return (
        <Box
            title={title}
            sx={{
                display: 'inline-block',
                width: { xs: 10, sm: 12 },
                height: { xs: 10, sm: 12 },
                borderRadius: shape === 'circle' ? '50%' : '3px',
                bgcolor: color || '#e0e0e0',
                border: '1px solid rgba(0,0,0,0.1)',
            }}
        />
    );
}

export default function UsersAnalyticsContent(vm: Vm) {
    const pieTotal = vm.includedUserTotals.reduce((sum, [, amount]) => sum + amount, 0);
    const [customOpen, setCustomOpen] = useState(false);
    const customActive = !RANGE_PRESETS.some((preset) => preset.months === vm.months);

    return (
        <Box
            sx={{
                maxWidth: 1200,
                mx: 'auto',
                p: { xs: 1.25, sm: 2 },
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: { xs: 1, sm: 1.25 },
                fontSize: { xs: '0.8125rem', sm: '1rem' },
            }}
        >
            <Stack sx={{ gap: 0.75, width: '100%' }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: 700,
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                    }}
                >

                    {tr("Users analytics — last")} {tr(vm.months === 1 ? "{0} month" : "{0} months", [vm.months])}
                </Typography>
                <Stack
                    direction="row"
                    aria-label={tr("quick month ranges")}
                    sx={{ gap: 0.75, flexWrap: 'wrap' }}
                >
                    {RANGE_PRESETS.map(({ months, label }) => (
                        <Button
                            key={label}
                            size="small"
                            onClick={() => vm.setMonths(months)}
                            variant={vm.months === months ? 'contained' : 'outlined'}
                            sx={{
                                minWidth: 0,
                                height: 32,
                                minHeight: 32,
                                py: 0,
                                px: { xs: 0.75, sm: 1.25 },
                                fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                            }}
                        >
                            {label}
                        </Button>
                    ))}
                    <Button
                        size="small"
                        onClick={() => setCustomOpen(true)}
                        variant={customActive ? 'contained' : 'outlined'}
                        sx={{
                            minWidth: 0,
                            height: 32,
                            minHeight: 32,
                            py: 0,
                            px: { xs: 0.75, sm: 1.25 },
                            fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                        }}
                    >
                        {customActive ? `${vm.months}m` : tr("Custom")}
                    </Button>
                </Stack>
                <CustomMonthsDialog
                    open={customOpen}
                    initialMonths={vm.months}
                    onClose={() => setCustomOpen(false)}
                    onApply={(months) => {
                        setCustomOpen(false);
                        vm.setMonths(months);
                    }}
                />
            </Stack>

            <Stack
                direction="row"
                sx={{
                    width: '100%',
                    flexWrap: 'nowrap',
                    gap: 0.5,
                    alignItems: 'center',
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    scrollbarWidth: 'thin',
                }}
            >
                <Button
                    size="small"
                    variant="outlined"
                    onClick={vm.selectNone}
                    sx={{
                        flex: '0 0 auto',
                        fontSize: '0.65rem',
                        minWidth: 0,
                        minHeight: 24,
                        height: 24,
                        py: 0,
                        px: 0.5,
                        lineHeight: 1,
                    }}
                >
                    none
                </Button>
                {vm.users.map(([user, total]) => (
                    <Button
                        key={user}
                        size="small"
                        variant={vm.selectedUsers.includes(user) ? 'contained' : 'outlined'}
                        onClick={() => vm.toggleUser(user)}
                        sx={{
                            flex: '1 0 auto',
                            whiteSpace: 'nowrap',
                            borderColor: vm.colorForUser(user),
                            color: vm.selectedUsers.includes(user) ? '#fff' : vm.colorForUser(user),
                            backgroundColor: vm.selectedUsers.includes(user) ? vm.colorForUser(user) : 'transparent',
                            textTransform: 'none',
                            fontSize: '0.65rem',
                            minWidth: 0,
                            minHeight: 24,
                            height: 24,
                            py: 0,
                            px: 0.75,
                            lineHeight: 1,
                        }}
                    >
                        {vm.resolveName(user)} — €{total.toLocaleString(intlLocale())}
                    </Button>
                ))}
                <Button
                    size="small"
                    variant="outlined"
                    onClick={vm.selectAll}
                    sx={{
                        flex: '0 0 auto',
                        fontSize: '0.65rem',
                        minWidth: 0,
                        minHeight: 24,
                        height: 24,
                        py: 0,
                        px: 0.5,
                        lineHeight: 1,
                    }}
                >

                    {tr("all")}
                </Button>
            </Stack>

            <Stack
                direction="row"
                sx={{
                    flexWrap: 'wrap',
                    gap: 0.75,
                }}
            >
                {vm.users.map(([user]) => (
                    <Chip
                        key={user}
                        size="small"
                        label={tr("Focus: {0}", [vm.resolveName(user)])}
                        onClick={() => vm.selectedUsers.includes(user) && vm.setFocusUser((prev) => (prev === user ? null : user))}
                        variant={vm.focusUser === user ? 'filled' : 'outlined'}
                        disabled={!vm.selectedUsers.includes(user)}
                        sx={{
                            borderColor: vm.colorForUser(user),
                            color: vm.focusUser === user ? '#fff' : vm.colorForUser(user),
                            backgroundColor: vm.focusUser === user ? vm.colorForUser(user) : 'transparent',
                            height: { xs: 24, sm: 28 },
                            fontSize: { xs: '0.7rem', sm: '0.8125rem' },
                            '& .MuiChip-label': { px: { xs: 0.75, sm: 1 } },
                        }}
                    />
                ))}
            </Stack>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: vm.focusUser ? '1fr 380px' : '1fr' },
                    gap: 1,
                }}
            >
                <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 }, height: { xs: 'auto', sm: 360 } }}>
                    <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >

                        {tr("Total by user")}
                    </Typography>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'minmax(150px, 200px) minmax(0, 1fr)' },
                            gap: { xs: 1, sm: 1.5 },
                            alignItems: 'center',
                            height: { xs: 'auto', sm: 300 },
                        }}
                    >
                        <Box sx={{ maxHeight: '100%', overflowY: 'auto' }}>
                            {vm.includedUserTotals.length === 0 ? (
                                <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>

                                    {tr("No data.")}
                                </Typography>
                            ) : (
                                <Box
                                    component="table"
                                    sx={{
                                        width: '100%',
                                        borderCollapse: 'collapse',
                                        fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                    }}
                                >
                                    <thead>
                                        <tr>
                                            <th style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>{tr("User")}</th>
                                            <th style={{ textAlign: 'right', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>%</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vm.includedUserTotals.map(([user, amount]) => (
                                            <tr key={user}>
                                                <td
                                                    style={{
                                                        padding: '4px 6px',
                                                        borderBottom: '1px solid #f0f0f0',
                                                        color: vm.colorForUser(user),
                                                    }}
                                                >
                                                    {vm.resolveName(user)}
                                                </td>
                                                <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0', textAlign: 'right' }}>
                                                    {formatPercentOfTotal(amount, pieTotal)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Box>
                            )}
                        </Box>
                        <Box sx={{ height: { xs: 250, sm: '100%' }, minHeight: { xs: 250, sm: 0 } }}>
                            <Pie data={vm.usersPie} options={vm.pieOptions} />
                        </Box>
                    </Box>
                </Paper>

                {vm.focusUser && vm.focusedPie && (
                    <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 }, height: { xs: 300, sm: 360 } }}>
                        <Typography
                            variant="subtitle2"
                            gutterBottom
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                            {vm.resolveName(vm.focusUser)}  {tr("— by category")}
                        </Typography>
                        <Box sx={{ height: { xs: 230, sm: 280 } }}>
                            <Pie
                                data={{ labels: vm.focusedPie.labels, datasets: vm.focusedPie.datasets }}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: { position: 'bottom' },
                                        tooltip: {
                                            callbacks: {
                                                label: (ctx: { raw: unknown }) =>
                                                    ` €${Number(ctx.raw).toLocaleString(intlLocale())}`,
                                            },
                                        },
                                    },
                                }}
                            />
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="caption" sx={{ opacity: 0.75 }}>

                            {tr("Total: €")}{vm.focusedPie.total.toLocaleString(intlLocale())}
                        </Typography>
                    </Paper>
                )}
            </Box>

            <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 } }}>
                <Typography
                    variant="subtitle2"
                    gutterBottom
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >

                    {tr("Breakdown by user → category → subcategory")}
                </Typography>
                {vm.grouped.length === 0 ? (
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>

                        {tr("No data.")}
                    </Typography>
                ) : (
                    <Box component="div" data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                        {vm.grouped.map(([user, arr]) => {
                            const userTotal = arr.reduce((sum, row) => sum + Number(row.amount || 0), 0);
                            return (
                            <Box key={user} sx={{ mb: { xs: 2, sm: 3 } }}>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        color: vm.colorForUser(user),
                                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                    }}
                                >
                                    {vm.resolveName(user)} — €
                                    {(vm.includedUserTotals.find(([u]) => u === user)?.[1] ?? 0).toLocaleString(intlLocale())}
                                </Typography>
                                <Box
                                    component="table"
                                    sx={{
                                        width: '100%',
                                        borderCollapse: 'collapse',
                                        mt: 0.75,
                                        tableLayout: 'fixed',
                                        fontSize: { xs: '0.7rem', sm: '0.875rem' },
                                    }}
                                >
                                    <colgroup>
                                        <col style={{ width: 28 }} />
                                        <col style={{ width: 16 }} />
                                        <col style={{ width: '26%' }} />
                                        <col style={{ width: 16 }} />
                                        <col style={{ width: '32%' }} />
                                        <col style={{ width: '16%' }} />
                                        <col style={{ width: '12%' }} />
                                    </colgroup>
                                    <thead>
                                        <tr>
                                            <th aria-label={tr("Include in chart")} style={{ padding: '4px 2px', borderBottom: '1px solid #ddd' }} />
                                            <th aria-label={tr("cat color")} style={{ padding: '4px 6px', borderBottom: '1px solid #ddd' }} />
                                            <th style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>{tr("Category")}</th>
                                            <th aria-label={tr("subcat color")} style={{ padding: '4px 6px', borderBottom: '1px solid #ddd' }} />
                                            <th style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>{tr("Subcategory")}</th>
                                            <th style={{ textAlign: 'right', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>€</th>
                                            <th style={{ textAlign: 'right', padding: '4px 6px', borderBottom: '1px solid #ddd' }}>%</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {arr.map((r, i) => {
                                            const catColor = vm.colorForCategory(r.categoryId);
                                            const subSwatch = catColor ? alpha(catColor as string, 0.2) : '#e0e0e0';
                                            const included = vm.isRowIncluded(r);
                                            return (
                                                <tr
                                                    key={r.categoryId + r.subcategoryId + i}
                                                    onClick={() => vm.goToTransactions(r)}
                                                    style={{ cursor: 'pointer', opacity: included ? 1 : 0.45 }}
                                                >
                                                    <td
                                                        style={{ padding: '2px 2px', borderBottom: '1px solid #f0f0f0', verticalAlign: 'middle' }}
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <Checkbox
                                                            size="small"
                                                            checked={included}
                                                            onChange={() => vm.toggleRowIncluded(r)}
                                                            slotProps={{
                                                                input: {
                                                                    'aria-label': tr("Include {0} / {1} in chart", [r.categoryName, r.subcategoryName]),
                                                                },
                                                            }}
                                                            sx={{ p: 0, '& .MuiSvgIcon-root': { fontSize: 18 } }}
                                                        />
                                                    </td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0', verticalAlign: 'middle' }}>
                                                        <Swatch color={catColor} shape="square" title={tr("Category color")} />
                                                    </td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0' }}>{r.categoryName}</td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0', verticalAlign: 'middle' }}>
                                                        <Swatch color={subSwatch} shape="circle" title={tr("Subcategory (tinted)")} />
                                                    </td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0' }}>{r.subcategoryName}</td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0', textAlign: 'right' }}>
                                                        {Number(r.amount).toLocaleString(intlLocale())}
                                                    </td>
                                                    <td style={{ padding: '4px 6px', borderBottom: '1px solid #f0f0f0', textAlign: 'right' }}>
                                                        {formatPercentOfTotal(Number(r.amount || 0), userTotal)}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Box>
                            </Box>
                            );
                        })}
                    </Box>
                )}
            </Paper>
        </Box>
    );
}

function CustomMonthsDialog({
    open,
    initialMonths,
    onClose,
    onApply,
}: {
    open: boolean;
    initialMonths: number;
    onClose: () => void;
    onApply: (months: number) => void;
}) {
    const [raw, setRaw] = useState('');

    useEffect(() => {
        if (open) setRaw(String(initialMonths));
    }, [open, initialMonths]);

    const trimmed = raw.trim();
    const months = Number(trimmed);
    const valid = /^\d+$/.test(trimmed) && months >= MIN_MONTHS && months <= MAX_MONTHS;
    const showError = trimmed.length > 0 && !valid;

    const submit = () => {
        if (!valid) return;
        onApply(months);
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle>{tr("Past months")}</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    margin="dense"
                    size="small"
                    label={tr("Months")}
                    value={raw}
                    onChange={(event) => setRaw(event.target.value)}
                    error={showError}
                    helperText={
                        showError
                            ? tr("Enter a whole number from {0} to {1}.", [MIN_MONTHS, MAX_MONTHS])
                            : tr("Full months ending at last month.")
                    }
                    fullWidth
                    slotProps={{
                        htmlInput: { inputMode: 'numeric', min: MIN_MONTHS, max: MAX_MONTHS },
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            submit();
                        }
                    }}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{tr("Cancel")}</Button>
                <Button variant="contained" onClick={submit} disabled={!valid}>

                    {tr("Apply")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
