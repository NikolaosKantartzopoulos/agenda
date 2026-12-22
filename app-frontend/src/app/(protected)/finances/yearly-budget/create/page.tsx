'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Alert, Typography, Stack, Chip, Button, TextField, MenuItem, useMediaQuery } from '@mui/material';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useTheme } from '@mui/material/styles';
import {
    CategoryBlockDesktop
} from "@/app/(protected)/finances/yearly-budget/create/finalize/_components/CategoryBlockDesktop";
import {
    CategoryBlockMobile
} from "@/app/(protected)/finances/yearly-budget/create/finalize/_components/CategoryBlockMobile";
import {useYearlyBudgetCreateController} from "@/app/(protected)/finances/_hooks/useYearlyBudgetCreateController";


export default function YearlyBudgetCreatePage() {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    const {
        activeTeamId,
        year,
        setYear,
        years,
        categoryGroups,
        displayNameByUsername,
        money,
        loadingContext,
        error,
        refreshContext,
        anySelected,
        selected,
        toggleSelected,
        resetChoices,
        handleNext,
    } = useYearlyBudgetCreateController();

    if (!activeTeamId) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="info">{tr("No active team selected.")}</Alert>
            </Box>
        );
    }

    if (error) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error">{String(error)}</Alert>
            </Box>
        );
    }

    if (loadingContext && categoryGroups.length === 0) {
        return <LoadingSpinner centered />;
    }

    const grand = categoryGroups.reduce((sum, g) => sum + g.signedTotal, 0);

    return (
        <Box
            sx={{
                maxWidth: 1100,
                mx: 'auto',
                p: { xs: 1.25, md: 2 },
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: { xs: 1, md: 1.25 },
                pb: { xs: 10, md: 2 },
            }}
        >
            {/* Header */}
            <Stack
                direction="row"
                sx={{
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    flexWrap: 'nowrap',
                    width: '100%',
                }}
            >
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: 700,
                        fontSize: { xs: '0.875rem', md: '1rem' },
                        flexShrink: 0,
                    }}
                >

                    {tr("Create yearly budget")}
                </Typography>

                <Stack
                    direction="row"
                    sx={{
                        gap: 0.75,
                        alignItems: 'center',
                        minWidth: 0,
                        flex: '1 1 auto',
                        justifyContent: 'flex-end',
                    }}
                >
                    <YearSelect value={year} onChange={setYear} options={years} />
                    <Chip
                        size="small"
                        color="primary"
                        variant="outlined"
                        label={money.format(grand)}
                        sx={{
                            height: 28,
                            fontSize: { xs: '0.7rem', md: '0.8125rem' },
                            maxWidth: '100%',
                            '& .MuiChip-label': { px: 0.75 },
                        }}
                    />
                </Stack>
            </Stack>
            <Alert
                severity="info"
                sx={{
                    py: { xs: 0.5, md: 1 },
                    px: { xs: 1, md: 2 },
                    fontSize: { xs: '0.75rem', md: '0.875rem' },
                    '& .MuiAlert-message': { py: { xs: 0.25, md: 0.5 } },
                }}
            >

                {tr("Select entries to include, then")} <b>{tr("Next")}</b>{tr(". Amounts can be adjusted on the next step.")}
            </Alert>
            {categoryGroups.length === 0 ? (
                <Alert severity="info">{tr("No available budget entries.")}</Alert>
            ) : isDesktop ? (
                categoryGroups.map(({ category, rows, signedTotal }) => (
                    <CategoryBlockDesktop
                        key={category.categoryId}
                        category={category}
                        rows={rows}
                        catTotalLabel={money.format(signedTotal)}
                        money={money}
                        selected={selected}
                        onToggle={toggleSelected}
                        onOpenCategory={() => {

                            void refreshContext();
                        }}
                        displayNameByUsername={displayNameByUsername}
                    />
                ))
            ) : (
                categoryGroups.map(({ category, rows, signedTotal }) => (
                    <CategoryBlockMobile
                        key={category.categoryId}
                        category={category}
                        rows={rows}
                        catTotalLabel={money.format(signedTotal)}
                        money={money}
                        selected={selected}
                        onToggle={toggleSelected}
                        onOpenCategory={() => {
                            void refreshContext();
                        }}
                        displayNameByUsername={displayNameByUsername}
                    />
                ))
            )}
            {/* Actions */}
            <Stack
                direction="row"
                sx={{
                    justifyContent: { xs: 'stretch', md: 'flex-end' },
                    gap: 1,
                    mt: { xs: 0, md: 1 },
                    position: { xs: 'fixed', md: 'static' },
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 10,
                    px: { xs: 1.25, md: 0 },
                    pt: { xs: 1, md: 0 },
                    pb: { xs: 'calc(8px + env(safe-area-inset-bottom))', md: 0 },
                    bgcolor: { xs: 'background.paper', md: 'transparent' },
                    borderTop: { xs: '1px solid', md: 'none' },
                    borderColor: { xs: 'divider', md: 'transparent' },
                    boxShadow: { xs: '0 -4px 12px rgba(0,0,0,0.06)', md: 'none' },
                }}
            >
                <Button
                    variant="outlined"
                    onClick={resetChoices}
                    sx={{ flex: { xs: '0 0 auto', md: '0 0 auto' }, fontSize: { xs: '0.75rem', md: '0.875rem' } }}
                >

                    {tr("Reset")}
                </Button>
                <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={!anySelected}
                    sx={{ flex: { xs: 1, md: '0 0 auto' }, fontSize: { xs: '0.8125rem', md: '0.875rem' } }}
                >

                    {tr("Next (")}{year}{tr(") → Finalize")}
                </Button>
            </Stack>
        </Box>
    );
}

/* Small piece */
function YearSelect({
                        value,
                        onChange,
                        options,
                    }: {
    value: number;
    onChange: (y: number) => void;
    options: number[];
}) {
    return (
        <TextField
            size="small"
            select
            label={tr("Year")}
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            sx={{
                minWidth: { xs: 96, md: 140 },
                width: { xs: 96, md: 'auto' },
                '& .MuiInputBase-input': { fontSize: { xs: '0.75rem', md: '0.875rem' }, py: { xs: 0.75, md: 1 } },
                '& .MuiInputLabel-root': { fontSize: { xs: '0.75rem', md: '1rem' } },
            }}
        >
            {options.map((y) => (
                <MenuItem key={y} value={y}>
                    {y}
                </MenuItem>
            ))}
        </TextField>
    );
}
