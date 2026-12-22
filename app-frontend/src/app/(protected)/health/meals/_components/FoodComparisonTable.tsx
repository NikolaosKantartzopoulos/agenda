'use client';

import * as React from 'react';
import NextLink from 'next/link';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import {
    Alert,
    Box,
    Button,
    ButtonBase,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    Typography,
} from '@mui/material';

import LoadingSpinner from '@/components/LoadingSpinner';
import SearchField from '@/components/SearchField';
import { intlLocale, sortLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference, useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';
import { normalizeGreek } from '@/lib/ui/utilities';
import { useHealthModuleQueries } from '../../_context/health-module-queries-context';
import { useHealthFoodEntriesQuery } from '../../_hooks/useHealthQueries';
import type { FoodEntryDto } from '../../_types/health-types';
import { mealNutritionTargets, type FoodNutrientKey } from '../../_utils/dailyNutrients';
import type { SortDirection } from '../../_utils/healthListSort';
import { nutritionDetailFields } from '../food-entries/_utils/foodEntryImport';
import { foodMicronutrientSources, foodNutritionFlags, foodNutritionPace } from '../_utils/mealTotals';
import FoodCatalog from './FoodCatalog';
import { foodCalorieColors, FoodNutritionPreview } from './FoodNutritionPreview';

type FoodSortField = {
    key: string;
    value: (entry: FoodEntryDto) => string | number | null | undefined;
};

type FoodColumn = FoodSortField & {
    key: 'title' | 'density' | FoodNutrientKey;
    label: () => string;
    numeric?: boolean;
};

const columnEmojis: Record<Exclude<FoodColumn['key'], 'density'>, string> = {
    title: '🍽️',
    kcal: '🔥',
    protein: '🥩',
    carbs: '🍞',
    fat: '🥑',
    fiber: '🌾',
    totalSugarsGrams: '🍇',
    addedSugarsGrams: '🍬',
    saturatedFatGrams: '🧈',
    transFatGrams: '🍩',
    monounsaturatedFatGrams: '🫒',
    polyunsaturatedFatGrams: '🐟',
    sodiumMilligrams: '🧂',
    potassiumMilligrams: '🍌',
    calciumMilligrams: '🦴',
    magnesiumMilligrams: '🌰',
    ironMilligrams: '🩸',
    vitaminDMicrograms: '☀️',
};

const foodColumn: FoodColumn = { key: 'title', label: () => tr("Food"), value: (entry) => entry.title };
const caloriesColumn: FoodColumn = { key: 'kcal', label: () => tr("Kcal"), numeric: true, value: (entry) => entry.body.kcal };
const nutrientColumns: readonly FoodColumn[] = [
    { key: 'protein', label: () => tr("Protein (g)"), numeric: true, value: (entry) => entry.body.protein },
    { key: 'carbs', label: () => tr("Carbs (g)"), numeric: true, value: (entry) => entry.body.carbs },
    { key: 'fat', label: () => tr("Fat (g)"), numeric: true, value: (entry) => entry.body.fat },
    { key: 'fiber', label: () => tr("Fiber (g)"), numeric: true, value: (entry) => entry.body.fiber },
    ...nutritionDetailFields.map(({ key, label }): FoodColumn => ({
        key,
        label,
        numeric: true,
        value: (entry) => entry.body.details?.[key],
    })),
];

const nutrientColumnKeys = nutrientColumns.map(({ key }) => key);
const densityOptions = [
    { key: 'carbs', label: "Carbs", shortLabel: "Carbs (short)" },
    { key: 'protein', label: "Protein", shortLabel: "Prot (density toggle)" },
    { key: 'fat', label: "Fat", shortLabel: "Fat" },
    { key: 'fiber', label: "Fiber", shortLabel: "Fiber (short)" },
] as const;
type DensityNutrientKey = (typeof densityOptions)[number]['key'];

const allDensityNutrients = densityOptions.map(({ key }) => key);

function densityColumn(nutrients: readonly DensityNutrientKey[]): FoodColumn {
    return {
        key: 'density',
        label: () => tr("g/100 kcal"),
        numeric: true,
        value: ({ body }) => {
            if (!(body.kcal > 0)) return null;

            let totalGrams = 0;
            for (const nutrient of nutrients) {
                const grams = body[nutrient];
                if (grams == null) return null;
                totalGrams += grams;
            }
            return (totalGrams / body.kcal) * 100;
        },
    };
}

type FoodSort = {
    column: FoodColumn;
    direction: SortDirection;
    nutrients?: readonly DensityNutrientKey[];
};

const defaultSort: FoodSort = { column: foodColumn, direction: 'asc' };
const densityButtonSx = { gap: 0.5, textTransform: 'none', whiteSpace: 'nowrap' };

function sortByNutrients(nutrients: readonly DensityNutrientKey[]): FoodSort {
    return nutrients.length ? { column: densityColumn(nutrients), direction: 'desc', nutrients } : defaultSort;
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

const gramAmount = String.raw`(\d+(?:[.,]\d+)?)\s*(?:grams?|γρ\.?|g)`;
const titleServingWeight = new RegExp(String.raw`\(\s*${gramAmount}\s*\)\s*$`, 'iu');
const notesServingWeight = new RegExp(
    String.raw`^\s*(?:per\s+|ανά\s+|μερίδα\s*:\s*|serving(?: size)?\s*:\s*)${gramAmount}(?![\p{L}\d])`,
    'iu',
);

function servingWeightGrams(entry: FoodEntryDto): number | undefined {
    const titleWeight = entry.title.match(titleServingWeight)?.[1];
    const notesWeight = entry.notes?.match(notesServingWeight)?.[1];
    const weights = [titleWeight, notesWeight]
        .filter((weight): weight is string => weight != null)
        .map((weight) => Number(weight.replace(',', '.')));
    const [weight] = weights;
    return weight > 0 && weights.every((other) => other === weight) ? weight : undefined;
}

function comparisonValue(column: FoodColumn, value: number, servingWeight: number | undefined): number | undefined {
    if (column.key === 'density') return value;
    return servingWeight === undefined ? undefined : (value / servingWeight) * 100;
}

type ComparisonRange = { min: number; max: number };

function includeInRange(range: ComparisonRange, value: number | undefined) {
    if (value === undefined || !Number.isFinite(value)) return;

    range.min = Math.min(range.min, value);
    range.max = Math.max(range.max, value);
}

function comparisonTextColor(value: number, range: ComparisonRange): string | undefined {
    if (!Number.isFinite(value)) return undefined;
    if (range.min === range.max) return 'var(--food-comparison-mid)';

    const position = (value - range.min) / (range.max - range.min);
    const endpoint = position < 0.5 ? 'low' : 'high';
    const endpointWeight = Math.abs(position - 0.5) * 200;
    return `color-mix(in srgb, var(--food-comparison-${endpoint}) ${endpointWeight}%, var(--food-comparison-mid))`;
}

export default function FoodComparisonTable({ teamId }: { teamId: string }) {
    const foodEntriesQuery = useHealthFoodEntriesQuery(teamId);
    const { maintenanceCalories, targetFiberGrams, macroRanges, userTargets } = useHealthModuleQueries();
    const nutritionTargets = React.useMemo(
        () => mealNutritionTargets(maintenanceCalories, targetFiberGrams, macroRanges, userTargets),
        [maintenanceCalories, targetFiberGrams, macroRanges, userTargets],
    );
    const [searchText, setSearchText] = React.useState('');
    const [sort, setSort] = React.useState<FoodSort>(defaultSort);
    const [columnsOpen, setColumnsOpen] = React.useState(false);
    const [showCatalog, setShowCatalog] = useStoredBooleanPreference(PREF_KEYS.healthFoodComparisonCatalog, false);
    const [hiddenColumnKeys, setHiddenColumnKeys] = useStoredJsonPreference<string[]>(
        PREF_KEYS.healthFoodComparisonHiddenColumns,
        [],
        isStringArray,
    );
    const visibleNutrientColumns = nutrientColumns.filter(({ key }) => !hiddenColumnKeys.includes(key));
    const selectedNutrients = sort.nutrients ?? [];
    const selectedDensityOptions = densityOptions.filter(({ key }) => selectedNutrients.includes(key));
    const columns = sort.column.key === 'density'
        ? [foodColumn, sort.column, caloriesColumn, ...visibleNutrientColumns]
        : [foodColumn, caloriesColumn, ...visibleNutrientColumns];

    function toggleNutrient(key: DensityNutrientKey) {
        setSort((current) => {
            const nutrients = current.nutrients ?? [];
            return sortByNutrients(nutrients.includes(key) ? nutrients.filter((nutrient) => nutrient !== key) : [...nutrients, key]);
        });
    }

    function updateHiddenColumns(keys: string[]) {
        setHiddenColumnKeys(keys);
        setSort((current) => keys.includes(current.column.key) ? defaultSort : current);
    }

    const entries = foodEntriesQuery.data ?? [];
    const search = normalizeGreek(searchText);
    const collator = new Intl.Collator(sortLocale(), { numeric: true, sensitivity: 'base' });
    const numberFormat = new Intl.NumberFormat(intlLocale(), { maximumSignificantDigits: 17 });
    const densityFormat = new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 0 });
    const filterZeroNutrients = selectedNutrients.length === 2;
    const sortedEntries = entries
        .filter((entry) => !filterZeroNutrients || selectedNutrients.every((key) => entry.body[key] !== 0))
        .filter((entry) => !search || normalizeGreek(`${entry.title} ${entry.emoji} ${entry.notes ?? ''}`).includes(search))
        .sort((left, right) => {
            const a = sort.column.value(left);
            const b = sort.column.value(right);
            const byTitle = () => collator.compare(left.title, right.title);
            if (a == null || b == null) {
                if (a == null && b == null) return byTitle();
                return a == null ? 1 : -1;
            }

            const comparison = typeof a === 'number' && typeof b === 'number'
                ? a - b
                : collator.compare(String(a), String(b));
            return (sort.direction === 'asc' ? comparison : -comparison) || byTitle();
        });

    const servingWeights = new Map(sortedEntries.map((entry) => [entry.uuid, servingWeightGrams(entry)]));
    const comparisonRanges = new Map<FoodColumn['key'], { comparable: ComparisonRange; perServing: ComparisonRange }>();
    for (const column of columns) {
        if (!column.numeric) continue;

        const comparable = { min: Infinity, max: -Infinity };
        const perServing = { min: Infinity, max: -Infinity };
        for (const entry of sortedEntries) {
            const value = column.value(entry);
            if (typeof value !== 'number') continue;

            includeInRange(perServing, value);
            includeInRange(comparable, comparisonValue(column, value, servingWeights.get(entry.uuid)));
        }
        comparisonRanges.set(column.key, { comparable, perServing });
    }

    const tableLabel = tr("Compare foods");
    const servingInfoId = React.useId();
    const columnsTitleId = React.useId();

    return (
        <Stack spacing={1.5} sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 } }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} useFlexGap sx={{ alignItems: { md: 'center' } }}>
                <Typography
                    component="h1"
                    variant="h6"
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: { md: 'auto' } }}
                >
                    <RestaurantOutlinedIcon aria-hidden="true" />
                    {tableLabel}
                </Typography>
                <SearchField
                    label={tr("Search food")}
                    value={searchText}
                    onValueChange={setSearchText}
                    sx={{ display: { xs: 'none', md: 'inline-flex' }, width: 240 }}
                />
                <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={(theme) => ({
                        display: { xs: 'grid', md: 'flex' },
                        gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
                        flexWrap: 'wrap',
                        alignSelf: 'stretch',
                        [theme.breakpoints.down('md')]: {
                            '& > .MuiButton-root': { px: 0.75, whiteSpace: 'normal' },
                        },
                    })}
                >
                    <Button
                        startIcon={<ViewColumnOutlinedIcon />}
                        variant="outlined"
                        aria-haspopup="dialog"
                        disabled={showCatalog}
                        onClick={() => setColumnsOpen(true)}
                    >
                        {tr("Columns")}
                    </Button>
                    <Button
                        variant={showCatalog ? 'contained' : 'outlined'}
                        aria-label={tr("Food grid")}
                        aria-pressed={showCatalog}
                        onClick={() => setShowCatalog((current) => !current)}
                        sx={{ minWidth: 0, px: { xs: 0.75, md: 1 } }}
                    >
                        <GridViewOutlinedIcon fontSize="small" />
                    </Button>
                    <Button
                        component={NextLink}
                        href="/health/meals/food-entries/manage"
                        startIcon={<SettingsOutlinedIcon />}
                        variant="outlined"
                        aria-label={tr("Manage food entries")}
                    >
                        <Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>
                            {tr("Manage foods")}
                        </Box>
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                            {tr("Manage food entries")}
                        </Box>
                    </Button>
                </Stack>
            </Stack>
            <Dialog
                fullScreen
                open={columnsOpen}
                onClose={() => setColumnsOpen(false)}
                aria-labelledby={columnsTitleId}
                slotProps={{ paper: { sx: { bgcolor: 'background.default', backgroundImage: 'none' } } }}
            >
                <DialogTitle component="div" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Typography id={columnsTitleId} component="h2" variant="h6">
                        {tr("Nutrient columns")}
                    </Typography>
                    <Button variant="contained" onClick={() => setColumnsOpen(false)}>{tr("Done")}</Button>
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={2} sx={{ maxWidth: 960, mx: 'auto' }}>
                        <Typography color="text.secondary">
                            {tr("Food and calories are always visible.")}
                        </Typography>
                        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                            <Button
                                variant="outlined"
                                disabled={visibleNutrientColumns.length === nutrientColumns.length}
                                onClick={() => updateHiddenColumns([])}
                            >
                                {tr("Show all")}
                            </Button>
                            <Button
                                variant="outlined"
                                disabled={visibleNutrientColumns.length === 0}
                                onClick={() => updateHiddenColumns(nutrientColumnKeys)}
                            >
                                {tr("Hide all")}
                            </Button>
                        </Stack>
                        <Box
                            role="group"
                            aria-labelledby={columnsTitleId}
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
                                gap: 1,
                            }}
                        >
                            {nutrientColumns.map((column) => (
                                <FormControlLabel
                                    key={column.key}
                                    sx={{ m: 0, minHeight: 44, border: 1, borderColor: 'divider', borderRadius: 1, pr: 1 }}
                                    label={column.label()}
                                    control={
                                        <Checkbox
                                            checked={!hiddenColumnKeys.includes(column.key)}
                                            onChange={(_, checked) => updateHiddenColumns(checked
                                                ? hiddenColumnKeys.filter((key) => key !== column.key)
                                                : [...hiddenColumnKeys, column.key])}
                                        />
                                    }
                                />
                            ))}
                        </Box>
                    </Stack>
                </DialogContent>
            </Dialog>
            {foodEntriesQuery.isPending && <LoadingSpinner centered sx={{ mt: 4 }} />}
            {foodEntriesQuery.isError && <Alert severity="error">{tr("Could not load food entries.")}</Alert>}
            {foodEntriesQuery.data && entries.length === 0 && (
                <Typography color="text.secondary">{tr("No saved foods yet.")}</Typography>
            )}
            {entries.length > 0 && (
                <Box
                    role="group"
                    aria-label={tr("Sort by nutrient density")}
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'repeat(3, minmax(0, 1fr))',
                            md: 'repeat(6, minmax(0, 1fr))',
                        },
                        gap: 0.5,
                        width: '100%',
                        maxWidth: 720,
                        alignSelf: { md: 'center' },
                    }}
                >
                    <Button
                        size="small"
                        variant={selectedNutrients.length === 0 ? 'contained' : 'outlined'}
                        aria-pressed={selectedNutrients.length === 0}
                        sx={densityButtonSx}
                        onClick={() => setSort(defaultSort)}
                    >
                        {tr("No nutrients")}
                    </Button>
                    {densityOptions.map(({ key, label, shortLabel }) => {
                        const selected = selectedNutrients.includes(key);
                        return (
                            <Button
                                key={key}
                                size="small"
                                variant={selected ? 'contained' : 'outlined'}
                                aria-label={tr(label)}
                                aria-pressed={selected}
                                sx={densityButtonSx}
                                onClick={() => toggleNutrient(key)}
                            >
                                <Box component="span" aria-hidden="true">{columnEmojis[key]}</Box>
                                {tr(shortLabel)}
                            </Button>
                        );
                    })}
                    <Button
                        size="small"
                        variant={selectedNutrients.length === allDensityNutrients.length ? 'contained' : 'outlined'}
                        aria-pressed={selectedNutrients.length === allDensityNutrients.length}
                        sx={densityButtonSx}
                        onClick={() => setSort(sortByNutrients(allDensityNutrients))}
                    >
                        {tr("All")}
                    </Button>
                </Box>
            )}
            <SearchField
                label={tr("Search food")}
                value={searchText}
                onValueChange={setSearchText}
                sx={{ display: { xs: 'inline-flex', md: 'none' }, width: '100%' }}
            />
            {showCatalog && sortedEntries.length > 0 && (
                <FoodCatalog
                    {...nutritionTargets}
                    entries={sortedEntries}
                    showFoodInitials={sort.column === foodColumn}
                    fullScreenOnMobile
                    singleLine
                />
            )}
            {entries.length > 0 && !showCatalog && (
                <>
                    <Typography id={servingInfoId} variant="body2" color="text.secondary">
                        {tr("Nutrition is per saved serving. A dash means no value was recorded.")}
                        {' '}{tr("Colors compare amounts per 100 g where the serving weight is known, or per saved serving otherwise.")}
                        {selectedNutrients.length > 0 && (
                            <> {tr("Nutrient density is measured in grams per 100 kcal.")}</>
                        )}
                    </Typography>
                    <TableContainer
                        component={Paper}
                        variant="outlined"
                        role="region"
                        aria-label={tableLabel}
                        tabIndex={0}
                        sx={{ maxHeight: '70dvh', overflow: 'auto' }}
                    >
                        <Table
                            size="small"
                            stickyHeader
                            aria-label={tableLabel}
                            aria-describedby={servingInfoId}
                            sx={(theme) => ({
                                '--food-comparison-low': '#b91c1c',
                                '--food-comparison-mid': '#8a6400',
                                '--food-comparison-high': '#166534',
                                ...theme.applyStyles('dark', {
                                    '--food-comparison-low': '#fca5a5',
                                    '--food-comparison-mid': '#fde047',
                                    '--food-comparison-high': '#86efac',
                                }),
                                width: 'max-content',
                                minWidth: '100%',
                                '& .MuiTableCell-root': { px: 1, py: 0.75 },
                                '& .MuiTableCell-head': { whiteSpace: 'nowrap' },
                                '& .MuiTableCell-alignRight': { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
                                '& .MuiTableCell-root[data-food-name]': {
                                    position: 'sticky',
                                    left: 0,
                                    zIndex: 1,
                                    bgcolor: 'background.paper',
                                    borderRight: 1,
                                    borderRightColor: 'divider',
                                    maxWidth: { xs: '40vw', sm: 260 },
                                    overflowWrap: 'anywhere',
                                },
                                '& .MuiTableCell-head[data-food-name]': { zIndex: 3 },
                            })}
                        >
                            <TableHead>
                                <TableRow>
                                    {columns.map((column) => {
                                        const active = sort.column === column;
                                        const label = column.label();
                                        const headerEmoji = column.key === 'density'
                                            ? selectedDensityOptions.map(({ key }) => columnEmojis[key]).join(' ')
                                            : columnEmojis[column.key];
                                        const accessibleLabel = column.key === 'density'
                                            ? selectedDensityOptions.map(({ label: nutrientLabel }) => tr(nutrientLabel)).join(' + ') + ', ' + label
                                            : undefined;
                                        return (
                                            <TableCell
                                                key={column.key}
                                                data-food-name={column === foodColumn ? '' : undefined}
                                                align={column.numeric ? 'right' : 'left'}
                                                sortDirection={active ? sort.direction : false}
                                            >
                                                <TableSortLabel
                                                    active={active}
                                                    direction={active ? sort.direction : 'asc'}
                                                    aria-label={accessibleLabel}
                                                    onClick={() => setSort((current) => ({
                                                        column,
                                                        nutrients: column.key === 'density' ? current.nutrients : undefined,
                                                        direction: current.column === column && current.direction === 'asc' ? 'desc' : 'asc',
                                                    }))}
                                                >
                                                    <span>
                                                        <span aria-hidden="true">{headerEmoji}{' '}</span>
                                                        {label}
                                                    </span>
                                                </TableSortLabel>
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {sortedEntries.map((entry) => {
                                    const { calorieTargets, dailyTargets, warningTargets, meterTargets } = nutritionTargets;
                                    const caloriePace = foodNutritionPace(entry.body, calorieTargets);
                                    return (
                                        <FoodNutritionPreview
                                            key={entry.uuid}
                                            entry={entry}
                                            calorieColor={foodCalorieColors[caloriePace]}
                                            caloriePace={caloriePace}
                                            flags={foodNutritionFlags(entry.body.details, warningTargets)}
                                            micronutrientSources={foodMicronutrientSources(entry.body.details, dailyTargets)}
                                            dailyTargets={dailyTargets}
                                            meterTargets={meterTargets}
                                            openOnClick
                                            fullScreenOnMobile
                                            swipeToOpen={false}
                                        >
                                            <TableRow hover sx={{ cursor: 'pointer' }}>
                                                {columns.map((column) => {
                                                    const value = column.value(entry);
                                                    const isName = column === foodColumn;
                                                    const formatter = column.key === 'density' ? densityFormat : numberFormat;
                                                    const range = comparisonRanges.get(column.key);
                                                    let textColor: string | undefined;
                                                    if (typeof value === 'number' && range) {
                                                        const comparable = comparisonValue(column, value, servingWeights.get(entry.uuid));
                                                        textColor = comparable !== undefined && Number.isFinite(comparable)
                                                            ? comparisonTextColor(comparable, range.comparable)
                                                            : comparisonTextColor(value, range.perServing);
                                                    }
                                                    return (
                                                        <TableCell
                                                            key={column.key}
                                                            component={isName ? 'th' : 'td'}
                                                            scope={isName ? 'row' : undefined}
                                                            align={column.numeric ? 'right' : 'left'}
                                                            sx={{ color: textColor }}
                                                            data-food-name={isName ? '' : undefined}
                                                        >
                                                            {isName ? (
                                                                <ButtonBase
                                                                    aria-haspopup="dialog"
                                                                    sx={{
                                                                        font: 'inherit',
                                                                        textAlign: 'start',
                                                                        alignItems: 'baseline',
                                                                        gap: 0.75,
                                                                        '&.Mui-focusVisible': { outline: '2px solid currentColor' },
                                                                    }}
                                                                >
                                                                    <span aria-hidden="true">{entry.emoji}</span>
                                                                    <span>{entry.title}</span>
                                                                </ButtonBase>
                                                            ) : (
                                                                typeof value === 'number' ? formatter.format(value) : (value ?? '—')
                                                            )}
                                                        </TableCell>
                                                    );
                                                })}
                                            </TableRow>
                                        </FoodNutritionPreview>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </>
            )}
            {entries.length > 0 && sortedEntries.length === 0 && (
                <Typography color="text.secondary">
                    {filterZeroNutrients ? tr("No food entries match the filters.") : tr("No food entries match the search.")}
                </Typography>
            )}
        </Stack>
    );
}
