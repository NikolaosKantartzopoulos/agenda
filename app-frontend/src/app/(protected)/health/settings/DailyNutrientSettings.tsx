'use client';

import * as React from 'react';
import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    Link,
    Menu,
    MenuItem,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';

import { translate as tr } from '@/i18n/translate';
import type { DailyNutrientTargets } from '../_types/health-types';
import {
    dailyNutrientRules,
    EFSA_MAGNESIUM_URL,
    WHO_HEALTHY_DIET_URL,
    whoDailyNutrientDefaults,
    type WhoDefaultProfile,
} from '../_utils/dailyNutrients';

export default function DailyNutrientSettings({
    maintenanceCalories,
    targetFiberGrams,
    saved,
    disabled,
    onSave,
}: {
    maintenanceCalories: number;
    targetFiberGrams: number;
    saved: DailyNutrientTargets | null | undefined;
    disabled: boolean;
    onSave: (overrides: DailyNutrientTargets) => void;
}) {
    type Draft = Partial<Record<keyof DailyNutrientTargets, string>>;
    const [draft, setDraft] = React.useState<Draft>({});
    const [defaultsMenu, setDefaultsMenu] = React.useState<HTMLElement | null>(null);
    const defaults = { ...whoDailyNutrientDefaults(maintenanceCalories), fiberGrams: targetFiberGrams };
    const values: DailyNutrientTargets = {};
    for (const { key } of dailyNutrientRules) {
        const text = draft[key];
        values[key] = text === undefined ? saved?.[key] ?? null : text.trim() ? Number(text) : null;
    }

    React.useEffect(() => {
        setDraft({});
    }, [saved]);

    const invalid = Object.values(values).some((value) => value !== null && (!Number.isFinite(value) || value <= 0));
    const changed = dailyNutrientRules.some(({ key }) => values[key] !== (saved?.[key] ?? null));

    const chooseProfile = (nextProfile: WhoDefaultProfile) => {
        setDraft({});
        setDefaultsMenu(null);
        const selectedDefaults = whoDailyNutrientDefaults(maintenanceCalories, nextProfile);
        onSave({
            sodiumMilligrams: null,
            saturatedFatGrams: null,
            addedSugarsGrams: null,
            fiberGrams: selectedDefaults.fiberGrams,
            potassiumMilligrams: selectedDefaults.potassiumMilligrams,
            magnesiumMilligrams: selectedDefaults.magnesiumMilligrams,
        });
    };

    return (
        <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <Box>
                <Typography component="h2" variant="body1" gutterBottom>
                    {tr("Daily nutrient limits and goals")}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {tr("Blank fields use the defaults shown. Saturated fat and added sugar limits use {0} maintenance kcal.", [maintenanceCalories])}
                    {' '}
                    <Link href={WHO_HEALTHY_DIET_URL} target="_blank" rel="noreferrer">
                        {tr("WHO guidance")}
                    </Link>
                    {' · '}
                    <Link href="https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx" target="_blank" rel="noreferrer">
                        {tr("Age/sex guidance")}
                    </Link>
                    {' · '}
                    <Link href={EFSA_MAGNESIUM_URL} target="_blank" rel="noreferrer">
                        {tr("EFSA magnesium guidance")}
                    </Link>
                </Typography>
              </Box>
              <Tooltip title={tr("Choose male or female reference defaults by decade")}>
                <IconButton
                    size="small"
                    aria-label={tr("Reference defaults")}
                    disabled={disabled}
                    onClick={(event) => setDefaultsMenu(event.currentTarget)}
                    sx={{ mt: -0.5 }}
                >
                    <SettingsIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Menu anchorEl={defaultsMenu} open={Boolean(defaultsMenu)} onClose={() => setDefaultsMenu(null)}>
                {(['male', 'female'] as const).map((sex) => [
                    <MenuItem key={`${sex}-heading`} disabled sx={{ opacity: '1 !important', fontWeight: 700, textTransform: 'capitalize' }}>
                        {tr(sex === 'male' ? "Male" : "Female")}
                    </MenuItem>,
                    ...([20, 30, 40, 50, 60, 70, 80] as const).map((decade) => (
                        <MenuItem key={`${sex}-${decade}`} disabled={disabled} onClick={() => chooseProfile({ sex, decade })} sx={{ pl: 3 }}>
                            {tr(`${decade}s`)}
                        </MenuItem>
                    )),
                ])}
              </Menu>
            </Stack>
            {(['limit', 'minimum'] as const).map((kind) => (
                <Stack key={kind} spacing={1}>
                    <Typography component="h3" variant="subtitle2">
                        {kind === 'limit' ? tr("Daily limits") : tr("Daily minimums")}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                        {dailyNutrientRules.filter((rule) => rule.kind === kind).map(({ key, label, unit }) => {
                            const value = values[key];
                            return (
                                <TextField
                                    key={key}
                                    type="number"
                                    size="small"
                                    label={label()}
                                    value={draft[key] ?? saved?.[key] ?? ''}
                                    placeholder={String(defaults[key])}
                                    error={value != null && (!Number.isFinite(value) || value <= 0)}
                                    onChange={(event) => {
                                        const text = event.target.value;
                                        setDraft((current) => ({ ...current, [key]: text }));
                                    }}
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                        htmlInput: { min: 0, step: 'any' },
                                        input: { endAdornment: <InputAdornment position="end">{unit}</InputAdornment> },
                                    }}
                                    sx={{ flex: '1 1 155px', maxWidth: { sm: 220 } }}
                                />
                            );
                        })}
                    </Box>
                </Stack>
            ))}
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {tr("The WHO sugar limit is for free sugars. The app counts recorded added sugars, which may be lower.")}
            </Typography>
            <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
                <Button variant="contained" disabled={disabled || invalid || !changed} onClick={() => onSave(values)}>
                    {tr("Save daily targets")}
                </Button>
            </Stack>
        </Stack>
    );
}
