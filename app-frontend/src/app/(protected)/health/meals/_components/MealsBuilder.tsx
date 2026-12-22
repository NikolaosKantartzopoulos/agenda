'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    ButtonBase,
    Dialog,
    DialogContent,
    DialogTitle,
    Fab,
    IconButton,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';
import { useMeContext } from '@/contexts/me-context';
import { useHealthModuleQueries } from '../../_context/health-module-queries-context';
import { getDailyLog, updateDailyLog } from '../../_api/health-client';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { healthKeys } from '../../_helpers/healthKeys';
import { useHealthFoodEntriesQuery } from '../../_hooks/useHealthQueries';
import type { DailyLogDto, FoodEntryDto, NutritionSection } from '../../_types/health-types';
import { useNutrientContributions } from '../../_components/NutrientContributionsDialog';
import { formatDisplayDate } from '../../_utils/dateHelpers';
import { mealNutritionTargets, type NutritionMeterTargets } from '../../_utils/dailyNutrients';
import { healthErrorTextColor } from '../../_utils/healthColors';
import { normalizeGreek } from '@/lib/ui/utilities';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';
import EatenMealsList, { eatenMealGridColumns, type EatenMealNutrition } from './EatenMealsList';
import DailyNutrientBadges from './DailyNutrientBadges';
import FoodCatalog from './FoodCatalog';
import MealFoodFilters from './MealFoodFilters';
import {
    foodCalorieColors,
    FoodNutritionBadges,
    FoodNutritionPreview,
    type FoodNutritionDisplayTargets,
} from './FoodNutritionPreview';
import { defaultFoodFilters, isFoodFilters, matchesFoodFilters, type FoodFilters } from '../_utils/foodFilters';
import { useRemoveDailyMeal, useReorderDailyMeals } from '../_hooks/useDailyMealMutations';
import {
    addLoggedFood,
    addOneFoodToLog,
    calculateMealTotals,
    dailyLogFromMealJson,
    dailyLogMealRows,
    moveMealRow,
    recordFood,
    recordedMealRows,
    removeLoggedFood,
    foodMicronutrientSources,
    foodNutritionFlags,
    foodNutritionPace,
    type MealDisplayRow,
    type MealJson,
    type MealMove,
    type MealTotals,
    type FoodNutritionFlagTargets,
} from '../_utils/mealTotals';

type SortMode = 'titleAsc' | 'titleDesc' | 'kcalAsc' | 'kcalDesc';

type MealTargetTotals = {
    cals: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
};

function sortEntries(entries: FoodEntryDto[], mode: SortMode): FoodEntryDto[] {
    return [...entries].sort((a, b) => {
        if (mode === 'titleAsc') return a.title.localeCompare(b.title);
        if (mode === 'titleDesc') return b.title.localeCompare(a.title);
        if (mode === 'kcalAsc') return a.body.kcal - b.body.kcal;
        return b.body.kcal - a.body.kcal;
    });
}

function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;

    const tagName = target.tagName.toLowerCase();
    return tagName === 'input' || tagName === 'textarea' || target.isContentEditable;
}

function formatTotal(value: number, suffix: string): string {
    const rounded = Math.round(value * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}${suffix}`;
}

function targetPercent(value: number, target: number): number {
    if (target <= 0) return 0;
    return Math.round((value / target) * 100);
}

type Rgb = [number, number, number];

function interpolateColor(from: Rgb, to: Rgb, ratio: number): string {
    const [r1, g1, b1] = from;
    const [r2, g2, b2] = to;
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
}

function progressiveTargetColor(percent: number, mode: 'light' | 'dark'): string {
    const clamped = Math.min(100, Math.max(0, percent));
    const [green, yellow, red]: [Rgb, Rgb, Rgb] = mode === 'dark'
        ? [[27, 48, 33], [61, 49, 22], [61, 30, 34]]
        : [[200, 230, 201], [255, 249, 196], [255, 205, 210]];

    if (clamped <= 50) {
        return interpolateColor(green, yellow, clamped / 50);
    }

    return interpolateColor(yellow, red, (clamped - 50) / 50);
}

function MealTotalsSummary({ nutrition, targets }: { nutrition: NutritionSection; targets: MealTargetTotals }) {
    const { renderContributionTrigger, contributionDialog } = useNutrientContributions(nutrition);
    const metrics = ([
        { key: 'kcal', label: tr("Calories"), emoji: '🔥', value: nutrition.caloriesConsumed, target: targets.cals, suffix: '' },
        { key: 'fiber', label: tr("Fiber"), emoji: '🥦', value: nutrition.fiberGrams ?? 0, target: targets.fiber, suffix: 'g' },
        { key: 'carbs', label: tr("Carbs"), emoji: '🍞', value: nutrition.carbsGrams, target: targets.carbs, suffix: 'g' },
        { key: 'protein', label: tr("Protein"), emoji: '🍗', value: nutrition.proteinGrams, target: targets.protein, suffix: 'g' },
        { key: 'fat', label: tr("Fat"), emoji: '🥑', value: nutrition.fatGrams, target: targets.fat, suffix: 'g' },
    ] as const).map((metric) => ({ ...metric, percent: targetPercent(metric.value, metric.target) }));

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                gap: 0.5,
                '& > *': { gridColumn: 'span 2' },
                '& > :nth-child(-n+2)': { gridColumn: 'span 3' },
            }}
        >
            {metrics.map((metric) => renderContributionTrigger({
                key: metric.key, label: metric.label, target: metric.target, unit: metric.suffix || 'kcal',
            }, (triggerProps) => (
                <ButtonBase
                    {...triggerProps}
                    sx={[
                        {
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'flex-start',
                            textAlign: 'start',
                            minWidth: 0,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                            bgcolor: progressiveTargetColor(metric.percent, 'light'),
                            color: '#212121',
                            px: 0.75,
                            py: 0.5,
                            '&:hover': { borderColor: 'currentColor' },
                            '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 1 },
                        },
                        (theme) => theme.applyStyles('dark', {
                            bgcolor: progressiveTargetColor(metric.percent, 'dark'),
                            color: 'text.primary',
                        }),
                    ]}
                >
                    <Stack component="span" direction="row" spacing={0.5} sx={{ alignItems: 'baseline' }}>
                        <Box component="span" role="img" aria-label={metric.label}>
                            {metric.emoji}
                        </Box>
                        <Typography component="span" variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                            {formatTotal(metric.value, metric.suffix)}
                        </Typography>
                    </Stack>
                    <Typography component="span" variant="caption" sx={{ display: 'block', lineHeight: 1.15 }}>
                        {metric.percent}{tr("% of")} {formatTotal(metric.target, metric.suffix)}
                    </Typography>
                </ButtonBase>
            )))}
            {contributionDialog}
        </Box>
    );
}

function MealFoodSearch({
    entries,
    filters,
    onFiltersChange,
    nutritionTargets,
    warningTargets,
    dailyTargets,
    meterTargets,
    onAdd,
    fullScreenOnMobile,
    inputRef,
    autoFocus = false,
    showEaten,
    onShowEaten,
}: {
    entries: FoodEntryDto[];
    filters: FoodFilters;
    onFiltersChange: (filters: FoodFilters) => void;
    nutritionTargets: Pick<MealTotals, 'cals' | 'protein' | 'fiber'> | null;
    warningTargets: FoodNutritionFlagTargets;
    dailyTargets: FoodNutritionDisplayTargets;
    meterTargets: NutritionMeterTargets;
    onAdd: (entry: FoodEntryDto) => void;
    fullScreenOnMobile: boolean;
    inputRef: React.RefObject<HTMLInputElement | null>;
    autoFocus?: boolean;
    showEaten?: boolean;
    onShowEaten?: () => void;
}) {
    const [query, setQuery] = React.useState('');
    const [open, setOpen] = React.useState(false);
    const [highlightedIndex, setHighlightedIndex] = React.useState(0);
    const normalizedQuery = normalizeGreek(query);
    const matches = React.useMemo(() => {
        if (!normalizedQuery) return [];
        return entries
            .flatMap((entry) => {
                const titleIndex = normalizeGreek(entry.title).indexOf(normalizedQuery);
                const labelIndex = normalizeGreek(`${entry.emoji} ${entry.title}`).indexOf(
                    normalizedQuery,
                );
                if (labelIndex < 0) return [];
                return [{ entry, titleIndex, labelIndex }];
            })
            .sort((a, b) => {
                const titleRank = (index: number) =>
                    index >= 0 ? index : Number.POSITIVE_INFINITY;
                const byTitle = titleRank(a.titleIndex) - titleRank(b.titleIndex);
                if (byTitle !== 0) return byTitle;
                return a.labelIndex - b.labelIndex;
            })
            .map((match) => match.entry)
            .slice(0, 8);
    }, [entries, normalizedQuery]);
    const popupOpen = open && matches.length > 0;
    const activeIndex = Math.min(highlightedIndex, matches.length - 1);

    React.useEffect(() => {
        setHighlightedIndex(0);
    }, [normalizedQuery]);

    const addMatch = (entry: FoodEntryDto) => {
        onAdd(entry);
        setQuery('');
        setOpen(false);
        setHighlightedIndex(0);
        window.setTimeout(() => inputRef.current?.focus(), 0);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setOpen(false);
            inputRef.current?.blur();
            return;
        }

        if (!popupOpen) return;

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setHighlightedIndex((activeIndex + 1) % matches.length);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setHighlightedIndex((activeIndex - 1 + matches.length) % matches.length);
            return;
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            addMatch(matches[activeIndex]);
        }
    };

    return (
        <Stack
            direction="row"
            spacing={{ xs: 0.5, md: 1 }}
            sx={{
                alignItems: 'center',
                flex: 1,
                minWidth: { xs: 0, md: 220 },
            }}
        >
            <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
                <SearchField
                    inputRef={inputRef}
                    autoFocus={autoFocus}
                    size="small"
                    label={tr("Search food")}
                    value={query}
                    onFocus={() => setOpen(true)}
                    onValueChange={(value) => {
                        setQuery(value);
                        setOpen(true);
                        if (!value) setHighlightedIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    sx={{
                        width: '100%',
                        '& .MuiInputBase-root': {
                            height: 30,
                        },
                        '& .MuiInputBase-input': {
                            boxSizing: 'border-box',
                            height: '100%',
                            py: 0,
                        },
                        '& .MuiInputLabel-root': {
                            transform: 'translate(14px, 5px) scale(1)',
                        },
                        '& .MuiInputLabel-shrink': {
                            transform: 'translate(14px, -9px) scale(0.75)',
                        },
                    }}
                />
                {popupOpen ? (
                    <Paper
                        elevation={6}
                        sx={{
                            position: 'absolute',
                            top: 'calc(100% + 4px)',
                            left: 0,
                            right: 0,
                            minWidth: { xs: 'min(260px, calc(100vw - 24px))', md: 0 },
                            zIndex: 20,
                            overflow: 'hidden',
                            border: 1,
                            borderColor: 'divider',
                        }}
                    >
                        <Stack
                            sx={{
                                maxHeight: { xs: 'min(45dvh, 280px)', md: 'min(60dvh, 420px)' },
                                overflowY: 'auto',
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                                '&::-webkit-scrollbar': { display: 'none' },
                                py: 0.5,
                            }}
                        >
                            {matches.map((entry, index) => {
                                const caloriePace = foodNutritionPace(entry.body, nutritionTargets);
                                const color = foodCalorieColors[caloriePace];
                                const flags = foodNutritionFlags(entry.body.details, warningTargets);
                                const micronutrientSources = foodMicronutrientSources(entry.body.details, dailyTargets);
                                const hasBadges = flags.length + micronutrientSources.length > 0;
                                return (
                                    <FoodNutritionPreview
                                        key={entry.uuid}
                                        entry={entry}
                                        calorieColor={color}
                                        caloriePace={caloriePace}
                                        flags={flags}
                                        micronutrientSources={micronutrientSources}
                                        dailyTargets={dailyTargets}
                                        meterTargets={meterTargets}
                                        fullScreenOnMobile={fullScreenOnMobile}
                                        placement="right-start"
                                        active={index === activeIndex}
                                    >
                                        <Box
                                            role="option"
                                            aria-selected={index === activeIndex}
                                            onMouseEnter={() => setHighlightedIndex(index)}
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={() => addMatch(entry)}
                                            sx={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: 0.5,
                                                flexShrink: 0,
                                                touchAction: 'pan-y pinch-zoom',
                                                userSelect: 'none',
                                                overflow: 'hidden',
                                                borderRadius: 1,
                                                px: 1.25,
                                                py: 0.75,
                                                cursor: 'pointer',
                                                bgcolor:
                                                    index === activeIndex
                                                        ? 'action.selected'
                                                        : 'transparent',
                                                '&:hover': { bgcolor: 'action.hover' },
                                            }}
                                        >
                                            <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {entry.emoji} {entry.title}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                    <Box component="span" sx={{
                                                        color: color === 'error.main' ? healthErrorTextColor : color,
                                                        fontWeight: 600,
                                                    }}>
                                                        {entry.body.kcal}
                                                    </Box>{' '}
                                                    {tr("cals · P")} {entry.body.protein} {tr("· C")}{' '}
                                                    {entry.body.carbs} {tr("· F")} {entry.body.fat}
                                                </Typography>
                                            </Box>
                                            {hasBadges && (
                                                <FoodNutritionBadges warnings={flags} sources={micronutrientSources} />
                                            )}
                                        </Box>
                                    </FoodNutritionPreview>
                                );
                            })}
                        </Stack>
                    </Paper>
                ) : null}
            </Box>
            <MealFoodFilters filters={filters} onChange={onFiltersChange} />
            {showEaten ? (
                <Button
                    size="small"
                    variant="outlined"
                    aria-label={tr("Έφαγα")}
                    title={tr("Έφαγα")}
                    onClick={onShowEaten}
                    sx={{
                        display: { xs: 'inline-flex', md: 'none' },
                        flexShrink: 0,
                        height: 30,
                        minWidth: 32,
                        px: 0.5,
                    }}
                >
                    <RestaurantMenuOutlinedIcon fontSize="small" />
                </Button>
            ) : null}
        </Stack>
    );
}

function LoggedMealsPanel({
    showSaved,
    savedTitle,
    savedMeals,
    mealNutrition,
    onRemoveSaved,
    removingSaved,
    onMoveSaved,
    reorderingSaved,
    sessionTitle,
    sessionMeals,
    onRemoveSession,
    onMoveSession,
    savingSession,
    showSectionTitles,
}: {
    showSaved: boolean;
    savedTitle: string;
    savedMeals: MealDisplayRow[];
    mealNutrition: EatenMealNutrition;
    onRemoveSaved: (meal: string) => void;
    removingSaved?: string | null;
    onMoveSaved: (move: MealMove) => void;
    reorderingSaved: boolean;
    sessionTitle: string;
    sessionMeals: MealDisplayRow[];
    onRemoveSession: (meal: string) => void;
    onMoveSession: (move: MealMove) => void;
    savingSession: boolean;
    showSectionTitles: boolean;
}) {
    const sectionLayout = {
        display: 'grid',
        gridColumn: '1 / -1',
        gridTemplateColumns: 'subgrid',
    };
    return (
        <Box sx={{
            display: 'grid',
            gridTemplateColumns: eatenMealGridColumns,
            columnGap: 0.5,
            rowGap: 2,
        }}>
            {showSaved ? (
                <Box sx={sectionLayout}>
                    {showSectionTitles ? (
                        <Typography variant="subtitle2" sx={{ gridColumn: '1 / -1', mb: 1 }}>
                            {savedTitle}
                        </Typography>
                    ) : null}
                    <EatenMealsList
                        meals={savedMeals}
                        nutrition={mealNutrition}
                        onRemove={onRemoveSaved}
                        removingMeal={removingSaved}
                        onMove={onMoveSaved}
                        reorderingDisabled={reorderingSaved || removingSaved != null}
                    />
                </Box>
            ) : null}
            {sessionMeals.length > 0 ? (
                <Box sx={sectionLayout}>
                    {showSectionTitles ? (
                        <Typography variant="subtitle2" sx={{ gridColumn: '1 / -1', mb: 1 }}>
                            {sessionTitle}
                        </Typography>
                    ) : null}
                    <EatenMealsList
                        meals={sessionMeals}
                        nutrition={mealNutrition}
                        onRemove={onRemoveSession}
                        onMove={onMoveSession}
                        reorderingDisabled={savingSession}
                    />
                </Box>
            ) : null}
            {!showSaved && sessionMeals.length === 0 ? (
                <Typography variant="body2" sx={{ gridColumn: '1 / -1', color: 'text.secondary' }}>
                    {tr("Nothing logged yet.")}
                </Typography>
            ) : null}
        </Box>
    );
}

export default function MealsBuilder({
    mealJson,
    onMealJsonChange,
    existingLog,
    logDate,
    banner,
    instantAdd = false,
    autoFocusSearch = false,
    savingDraft = false,
    fixedEatenButton = false,
    groupFoodsByInitial = false,
    fullScreenFoodPreviewOnMobile = false,
}: {
    mealJson: MealJson;
    onMealJsonChange: (next: MealJson) => void;
    existingLog?: DailyLogDto | null;
    /** Day being edited, used to title the draft list before a log exists. */
    logDate?: string;
    banner?: React.ReactNode;
    /** When a day is open, each food click is saved immediately. */
    instantAdd?: boolean;
    autoFocusSearch?: boolean;
    savingDraft?: boolean;
    fixedEatenButton?: boolean;
    groupFoodsByInitial?: boolean;
    fullScreenFoodPreviewOnMobile?: boolean;
}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { macroRanges, maintenanceCalories, targetFiberGrams, userTargets } = useHealthModuleQueries();
    const { mealTargets, calorieTargets: foodNutritionTargets, dailyTargets, warningTargets, meterTargets } = React.useMemo(
        () => mealNutritionTargets(maintenanceCalories, targetFiberGrams, macroRanges, userTargets),
        [maintenanceCalories, targetFiberGrams, macroRanges, userTargets],
    );
    const [sortMode, setSortMode] = React.useState<SortMode>('titleAsc');
    const [foodFilters, setFoodFilters] = useStoredJsonPreference(
        PREF_KEYS.healthMealFoodFilters,
        defaultFoodFilters,
        isFoodFilters,
    );
    const [eatenOpen, setEatenOpen] = React.useState(false);
    const foodSearchInputRef = React.useRef<HTMLInputElement | null>(null);
    const eatenLogRef = React.useRef(existingLog ?? null);
    const pendingInstantAdds = React.useRef(0);
    const instantAddChain = React.useRef(Promise.resolve());
    const reorderSavedMeals = useReorderDailyMeals(activeTeamId, username, existingLog?.logDate ?? '', instantAddChain);
    const removeEatenMutation = useRemoveDailyMeal(activeTeamId, username, existingLog?.logDate ?? '', instantAddChain);

    const foodEntriesQuery = useHealthFoodEntriesQuery(activeTeamId);

    React.useEffect(() => {
        if (!autoFocusSearch) return;
        const frame = window.requestAnimationFrame(() => {
            foodSearchInputRef.current?.focus();
        });
        return () => window.cancelAnimationFrame(frame);
    }, [autoFocusSearch]);

    React.useEffect(() => {
        const handleDocumentKeyDown = (event: KeyboardEvent) => {
            if (
                event.key !== '/' ||
                event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                isEditableTarget(event.target)
            ) {
                return;
            }

            event.preventDefault();
            foodSearchInputRef.current?.focus();
        };

        document.addEventListener('keydown', handleDocumentKeyDown);
        return () => document.removeEventListener('keydown', handleDocumentKeyDown);
    }, []);

    const sortedEntries = React.useMemo(
        () => sortEntries(
            (foodEntriesQuery.data ?? []).filter((entry) => matchesFoodFilters(entry.body, foodFilters, warningTargets)),
            sortMode,
        ),
        [foodEntriesQuery.data, foodFilters, sortMode, warningTargets],
    );
    const showFoodInitials = groupFoodsByInitial && sortMode.startsWith('title');
    const draftFoods = React.useMemo(() => Object.values(mealJson), [mealJson]);
    const mealTotals = React.useMemo(() => calculateMealTotals(draftFoods), [draftFoods]);
    const displayedNutrition = React.useMemo(
        () => dailyLogFromMealJson(logDate ?? '', mealJson, existingLog).nutrition,
        [logDate, mealJson, existingLog],
    );
    const eatenMeals = React.useMemo(() => existingLog ? dailyLogMealRows(existingLog.nutrition) : [], [existingLog]);
    const sessionMeals = React.useMemo(() => recordedMealRows(draftFoods), [draftFoods]);
    const showSavedMeals = Boolean(existingLog);
    const showSessionMeals = sessionMeals.length > 0;
    const showEaten = showSavedMeals || showSessionMeals;
    const showBothLists = showSavedMeals && showSessionMeals;
    const mealNutrition = { calorieTargets: foodNutritionTargets, dailyTargets, warningTargets, meterTargets };
    React.useEffect(() => {
        if (pendingInstantAdds.current === 0) {
            eatenLogRef.current = existingLog ?? null;
        }
    }, [existingLog]);

    const addEntry = (entry: FoodEntryDto) => {
        const item = recordFood(entry);
        if (!instantAdd || !existingLog || !activeTeamId || !username) {
            const next = addLoggedFood(draftFoods, item);
            onMealJsonChange(Object.fromEntries(next.map((food) => [food.id, food])));
            return;
        }

        if (!reorderSavedMeals.isPending && !removeEatenMutation.isPending) {
            const base = eatenLogRef.current ?? existingLog;
            const optimistic = addOneFoodToLog(base, item);
            eatenLogRef.current = optimistic;
            queryClient.setQueryData(
                healthKeys.dailyLog(activeTeamId, username, optimistic.logDate),
                optimistic,
            );
        }
        pendingInstantAdds.current += 1;

        const logDate = existingLog.logDate;
        instantAddChain.current = instantAddChain.current
            .catch(() => undefined)
            .then(async () => {
                try {
                    const current = await getDailyLog(activeTeamId, username, logDate);
                    const saved = await updateDailyLog(
                        activeTeamId,
                        username,
                        logDate,
                        addOneFoodToLog(current, item),
                    );
                    pendingInstantAdds.current = Math.max(0, pendingInstantAdds.current - 1);
                    if (pendingInstantAdds.current === 0) {
                        eatenLogRef.current = saved;
                        queryClient.setQueryData(
                            healthKeys.dailyLog(activeTeamId, username, saved.logDate),
                            saved,
                        );
                        await invalidateHealthDailyLogCache(
                            queryClient,
                            activeTeamId,
                            username,
                            saved.logDate,
                        );
                    }
                } catch (error: unknown) {
                    pendingInstantAdds.current = Math.max(0, pendingInstantAdds.current - 1);
                    toast.error(error instanceof Error ? error.message : tr("Could not add food"));
                    if (pendingInstantAdds.current === 0) {
                        await invalidateHealthDailyLogCache(
                            queryClient,
                            activeTeamId,
                            username,
                            logDate,
                        );
                    }
                }
            });
    };

    const toggleTitleSort = () => {
        setSortMode((current) => (current === 'titleAsc' ? 'titleDesc' : 'titleAsc'));
    };

    const toggleKcalSort = () => {
        setSortMode((current) => (current === 'kcalAsc' ? 'kcalDesc' : 'kcalAsc'));
    };

    const dateLabel = existingLog?.logDate ?? logDate;
    const savedTitle = dateLabel
        ? tr("Already eaten · {0}", [formatDisplayDate(dateLabel)])
        : tr("Already eaten");
    const sessionTitle = dateLabel ? tr("Adding · {0}", [formatDisplayDate(dateLabel)]) : tr("Adding");
    const listTitle = showBothLists
        ? dateLabel
            ? tr("Meals · {0}", [formatDisplayDate(dateLabel)])
            : tr("Meals")
        : showSavedMeals
          ? savedTitle
          : sessionTitle;
    const removeSessionMeal = (id: string) => {
        const next = removeLoggedFood(draftFoods, id);
        onMealJsonChange(Object.fromEntries(next.map((food) => [food.id, food])));
    };
    const reorderSessionMeals = (move: MealMove) => {
        const reordered = moveMealRow(sessionMeals, move);
        onMealJsonChange(Object.fromEntries(reordered.map(({ key }) => [key, mealJson[key]])));
    };
    const removingSavedMeal = removeEatenMutation.isPending ? removeEatenMutation.variables : null;
    const kcalSortLabel = sortMode === 'kcalDesc' ? tr("cals ↓") : tr("cals ↑");
    const manageFoodLabel = tr("Manage food entries");

    const dailyTotals = (
        <Stack spacing={0.75}>
            <MealTotalsSummary nutrition={displayedNutrition} targets={mealTargets} />
            {existingLog ? (
                <Typography variant="caption" sx={{ color: 'text.secondary', px: 0.5 }}>
                    {tr("Day after adding · session")} {formatTotal(mealTotals.cals, '')}  {tr("kcal will be added to")} {formatTotal(existingLog.nutrition.caloriesConsumed, '')}  {tr("already logged.")}
                </Typography>
            ) : null}
        </Stack>
    );

    return (
        <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            sx={{
                alignItems: 'flex-start',
                pb: fixedEatenButton ? { xs: 'calc(72px + env(safe-area-inset-bottom, 0px))', md: 0 } : undefined,
            }}
        >
            <Stack spacing={2} sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                {banner}
                <Stack
                    direction="row"
                    useFlexGap
                    spacing={{ xs: 0.5, md: 1 }}
                    sx={{
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <MealFoodSearch
                        entries={sortedEntries}
                        filters={foodFilters}
                        onFiltersChange={setFoodFilters}
                        nutritionTargets={foodNutritionTargets}
                        warningTargets={warningTargets}
                        dailyTargets={dailyTargets}
                        meterTargets={meterTargets}
                        onAdd={addEntry}
                        fullScreenOnMobile={fullScreenFoodPreviewOnMobile}
                        inputRef={foodSearchInputRef}
                        autoFocus={autoFocusSearch}
                        showEaten={showEaten && !fixedEatenButton}
                        onShowEaten={() => setEatenOpen(true)}
                    />
                    <Stack
                        direction="row"
                        useFlexGap
                        spacing={{ xs: 0.5, md: 1 }}
                        sx={{
                            alignItems: 'center',
                            flexShrink: 0,
                            // Preserve the small sort buttons' desktop line height plus vertical spacing.
                            '& .MuiButton-root': { height: { xs: 30, md: 'calc(1lh + 8px)' } },
                        }}
                    >
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                '& .MuiButton-root': {
                                    minWidth: { xs: 32, md: 72 },
                                    px: { xs: 0.5, md: 1.25 },
                                },
                            }}
                        >
                            <Button
                                size="small"
                                variant={sortMode.startsWith('title') ? 'contained' : 'outlined'}
                                onClick={toggleTitleSort}
                                sx={{
                                    borderTopRightRadius: 0,
                                    borderBottomRightRadius: 0,
                                }}
                            >
                                {sortMode === 'titleDesc' ? tr("Z-A") : tr("A-Z")}
                            </Button>
                            <Button
                                size="small"
                                variant={sortMode.startsWith('kcal') ? 'contained' : 'outlined'}
                                onClick={toggleKcalSort}
                                sx={{
                                    borderTopLeftRadius: 0,
                                    borderBottomLeftRadius: 0,
                                }}
                            >
                                {kcalSortLabel}
                            </Button>
                        </Box>
                        <Button
                            variant="outlined"
                            size="small"
                            aria-label={manageFoodLabel}
                            onClick={() => router.push('/health/meals/food-entries/manage')}
                            sx={{
                                minWidth: 0,
                                aspectRatio: '1 / 1',
                                p: 0,
                            }}
                        >
                            <SettingsOutlinedIcon fontSize="small" />
                        </Button>
                    </Stack>
                </Stack>

                <Stack spacing={2}>
                    {foodEntriesQuery.isLoading ? <LoadingSpinner /> : null}
                    {foodEntriesQuery.isError ? (
                        <Alert severity="error">{tr("Could not load food entries.")}</Alert>
                    ) : null}

                    <DailyNutrientBadges
                        nutrition={displayedNutrition}
                        savedLog={existingLog}
                        pendingFoodChangesRef={instantAddChain}
                        targetFiberGrams={targetFiberGrams}
                        maintenanceCalories={maintenanceCalories}
                        overrides={userTargets?.dailyNutrients}
                    />
                    <FoodCatalog
                        entries={sortedEntries}
                        showFoodInitials={showFoodInitials}
                        singleLine={groupFoodsByInitial}
                        calorieTargets={foodNutritionTargets}
                        dailyTargets={dailyTargets}
                        warningTargets={warningTargets}
                        meterTargets={meterTargets}
                        onAdd={addEntry}
                        fullScreenOnMobile={fullScreenFoodPreviewOnMobile}
                    />

                    {foodEntriesQuery.isSuccess && sortedEntries.length === 0 ? (
                        <Alert severity="info">
                            {foodEntriesQuery.data.length > 0
                                ? tr("No food entries match the filters.")
                                : tr("Create food entries to start logging meals.")}
                        </Alert>
                    ) : null}
                </Stack>

                <Box sx={{ display: { md: 'none' } }}>{dailyTotals}</Box>
            </Stack>
            <Stack
                spacing={1}
                useFlexGap
                sx={{
                    display: { xs: 'none', md: 'flex' },
                    width: 'max-content',
                    minWidth: 300,
                    maxWidth: 'max(300px, calc(100% - 560px))',
                    flexShrink: 0,
                    position: 'sticky',
                    top: `calc(${NAVBAR_HEIGHT}px + 1rem)`,
                    maxHeight: `calc(100dvh - ${NAVBAR_HEIGHT}px - 2rem)`,
                }}
            >
                <Paper variant="outlined" sx={{ minHeight: 0, overflow: 'auto', p: 1.5 }}>
                    {showBothLists ? null : (
                        <Typography variant="subtitle2" sx={{ mb: 1 }}>
                            {listTitle}
                        </Typography>
                    )}
                    <LoggedMealsPanel
                        showSaved={showSavedMeals}
                        savedTitle={savedTitle}
                        savedMeals={eatenMeals}
                        mealNutrition={mealNutrition}
                        onRemoveSaved={(meal) => removeEatenMutation.mutate(meal)}
                        removingSaved={removingSavedMeal}
                        onMoveSaved={reorderSavedMeals.mutate}
                        reorderingSaved={reorderSavedMeals.isPending}
                        sessionTitle={sessionTitle}
                        sessionMeals={sessionMeals}
                        onRemoveSession={removeSessionMeal}
                        onMoveSession={reorderSessionMeals}
                        savingSession={savingDraft}
                        showSectionTitles={showBothLists}
                    />
                </Paper>
                <Box sx={{ flexShrink: 0 }}>{dailyTotals}</Box>
            </Stack>
            {fixedEatenButton && (
                <Fab
                    variant="extended"
                    size="medium"
                    color="primary"
                    aria-haspopup="dialog"
                    onClick={() => setEatenOpen(true)}
                    sx={{
                        display: { xs: 'inline-flex', md: 'none' },
                        position: 'fixed',
                        right: 'calc(16px + env(safe-area-inset-right, 0px))',
                        bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
                        gap: 1,
                        textTransform: 'none',
                    }}
                >
                    <RestaurantMenuOutlinedIcon fontSize="small" />
                    {tr("Έφαγα")}
                </Fab>
            )}
            <Dialog
                open={eatenOpen}
                onClose={() => setEatenOpen(false)}
                aria-labelledby="eaten-meals-title"
                sx={{
                    top: `calc(${NAVBAR_HEIGHT}px + 1rem)`,
                    '& .MuiDialog-container': {
                        alignItems: 'flex-start',
                    },
                }}
                slotProps={{
                    paper: {
                        sx: {
                            m: 0,
                            width: 'max-content',
                            minWidth: 'min(440px, calc(100% - 2rem))',
                            maxWidth: 'calc(100% - 2rem)',
                            maxHeight: `calc(100dvh - ${NAVBAR_HEIGHT}px - 2rem)`,
                        },
                    },
                }}
            >
                <DialogTitle id="eaten-meals-title" sx={{ pr: 6, py: 1.25 }}>
                    {listTitle}
                    <IconButton
                        aria-label={tr("Close")}
                        onClick={() => setEatenOpen(false)}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    <LoggedMealsPanel
                        showSaved={showSavedMeals}
                        savedTitle={savedTitle}
                        savedMeals={eatenMeals}
                        mealNutrition={mealNutrition}
                        onRemoveSaved={(meal) => removeEatenMutation.mutate(meal)}
                        removingSaved={removingSavedMeal}
                        onMoveSaved={reorderSavedMeals.mutate}
                        reorderingSaved={reorderSavedMeals.isPending}
                        sessionTitle={sessionTitle}
                        sessionMeals={sessionMeals}
                        onRemoveSession={removeSessionMeal}
                        onMoveSession={reorderSessionMeals}
                        savingSession={savingDraft}
                        showSectionTitles={showBothLists}
                    />
                </DialogContent>
            </Dialog>
        </Stack>
    );
}
