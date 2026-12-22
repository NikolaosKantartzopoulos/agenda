'use client';

import * as React from 'react';
import {
    Badge, Box, Button, IconButton, Popover, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';

import { translate as tr } from '@/i18n/translate';
import { defaultFoodFilters, foodWarningFilters, hasFoodFilters, type FoodFilters, type WarningMode } from '../_utils/foodFilters';
import { foodNutritionFlagRules } from '../_utils/mealTotals';

export default function MealFoodFilters({
    filters,
    onChange,
}: {
    filters: FoodFilters;
    onChange: (filters: FoodFilters) => void;
}) {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    const titleId = React.useId();
    const active = hasFoodFilters(filters);
    const calorieRangeInvalid = filters.minCalories !== null && filters.maxCalories !== null
        && filters.minCalories > filters.maxCalories;
    const numericFields = [
        { key: 'minCalories', label: tr("Min. calories") },
        { key: 'maxCalories', label: tr("Max. calories") },
        { key: 'minProtein', label: tr("Min. protein (g)") },
        { key: 'minFiber', label: tr("Min. fiber (g)") },
        { key: 'maxCarbs', label: tr("Max. carbs (g)") },
        { key: 'maxFat', label: tr("Max. fat (g)") },
    ] as const;
    const { warnings } = filters;
    const allWarningsMode = Object.values(warnings).every((mode) => mode === warnings.sodiumMilligrams)
        ? warnings.sodiumMilligrams
        : null;
    const warningRows = [
        { key: 'all' as const, label: tr("All warnings"), icon: null, mode: allWarningsMode },
        ...foodNutritionFlagRules.map(({ key, name, icon }) => ({
            key, label: name(), icon, mode: warnings[key],
        })),
    ];

    return (
        <>
            <Badge color="primary" variant="dot" invisible={!active} sx={{ flexShrink: 0 }}>
                <IconButton
                    aria-label={tr("Food filters")}
                    title={tr("Food filters")}
                    aria-haspopup="dialog"
                    aria-expanded={Boolean(anchor)}
                    onClick={(event) => setAnchor(event.currentTarget)}
                    sx={{
                        border: 1,
                        borderColor: active ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        color: active ? 'primary.main' : undefined,
                        width: 30,
                        height: 30,
                    }}
                >
                    <FilterListIcon fontSize="small" />
                </IconButton>
            </Badge>
            <Popover
                open={Boolean(anchor)}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        role: 'dialog',
                        'aria-labelledby': titleId,
                        sx: { width: 'min(360px, calc(100vw - 32px))', borderRadius: 2, mt: 0.5 },
                    },
                }}
            >
                <Stack spacing={2} sx={{ p: 2 }}>
                    <Typography id={titleId} variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {tr("Food filters")}
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
                        {numericFields.map(({ key, label }) => (
                            <TextField
                                key={key}
                                label={label}
                                size="small"
                                type="number"
                                value={filters[key] ?? ''}
                                slotProps={{ htmlInput: { min: 0, step: 'any' } }}
                                error={calorieRangeInvalid && (key === 'minCalories' || key === 'maxCalories')}
                                onChange={(event) => {
                                    const value = Number(event.target.value);
                                    if (!Number.isFinite(value) || value < 0) return;
                                    onChange({ ...filters, [key]: event.target.value === '' ? null : value });
                                }}
                            />
                        ))}
                        {calorieRangeInvalid && (
                            <Typography color="error" variant="caption" sx={{ gridColumn: '1 / -1' }}>
                                {tr("Minimum calories must be at most maximum calories.")}
                            </Typography>
                        )}
                    </Box>
                    <Stack spacing={0.75} sx={{ borderTop: 1, borderColor: 'divider', pt: 1.25 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {tr("Nutrition warnings")}
                        </Typography>
                        {warningRows.map(({ key, label, icon, mode }) => (
                            <Stack
                                key={key}
                                direction="row"
                                spacing={0.5}
                                sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                            >
                                <Typography variant="body2">
                                    {icon && <span aria-hidden="true">{icon} </span>}
                                    {label}
                                </Typography>
                                <ToggleButtonGroup
                                    exclusive
                                    size="small"
                                    color="primary"
                                    value={mode}
                                    aria-label={label}
                                    sx={{ flexShrink: 0, '& .MuiToggleButton-root': { px: 0.75, py: 0.5 } }}
                                    onChange={(_, nextMode: WarningMode | null) => {
                                        if (!nextMode) return;
                                        onChange({
                                            ...filters,
                                            warnings: key === 'all'
                                                ? foodWarningFilters(nextMode)
                                                : { ...warnings, [key]: nextMode },
                                        });
                                    }}
                                >
                                    <ToggleButton value="hide">{tr("Hide")}</ToggleButton>
                                    <ToggleButton value="all">{tr("All")}</ToggleButton>
                                    <ToggleButton value="only">{tr("Only")}</ToggleButton>
                                </ToggleButtonGroup>
                            </Stack>
                        ))}
                    </Stack>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1, borderTop: 1, borderColor: 'divider' }}>
                        <Button size="small" disabled={!active} onClick={() => onChange(defaultFoodFilters)}>
                            {tr("Clear all filters")}
                        </Button>
                    </Box>
                </Stack>
            </Popover>
        </>
    );
}
