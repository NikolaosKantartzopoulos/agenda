'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    ListItemIcon,
    Menu,
    MenuItem,
    Paper,
    Slider,
    Stack,
    Typography,
} from '@mui/material';
import DataObjectOutlinedIcon from '@mui/icons-material/DataObjectOutlined';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import FormatSizeOutlinedIcon from '@mui/icons-material/FormatSizeOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useParams, useRouter } from 'next/navigation';

import { useMeContext } from '@/contexts/me-context';
import CyclingDetailMetrics from '../_components/CyclingDetailMetrics';
import DailyNutritionMeters from '../_components/DailyNutritionMeters';
import HealthLogMetricsTable from '../_components/HealthLogMetricsTable';
import HrZonesRow, { hasHrZoneValues, HrZonesTable } from '../_components/HrZonesRow';
import SetWeightDialog from '../_components/SetWeightDialog';
import type { HrZoneBpmLimits, HrZonesSection } from '../_types/health-types';
import { DEFAULT_HR_ZONE_BPM } from '../_utils/hrZoneBpm';
import { mealNutritionTargets } from '../_utils/dailyNutrients';
import { formatDisplayDate, monthsBeforeIso } from '../_utils/dateHelpers';
import { computeHealthListStats } from '../_utils/healthListColors';
import { healthToolbarIconButtonSx } from '../_utils/healthToolbarSx';
import { healthActions, healthSections } from '../_utils/healthUiLabels';
import DailyNutrientBadges from '../meals/_components/DailyNutrientBadges';
import EatenMealsList, { eatenMealGridColumns } from '../meals/_components/EatenMealsList';
import { useRemoveDailyMeal, useReorderDailyMeals } from '../meals/_hooks/useDailyMealMutations';
import { dailyLogMealRows, type MealDisplayRow } from '../meals/_utils/mealTotals';
import { wizardHref } from '../new/_utils/wizardParams';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import useHealthError from '@/hooks/useHealthError';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';
import {
    useHealthDailyLogQuery,
    useHealthDailyLogsQuery,
    useHealthMacroRangesQuery,
    useHealthUserTargetsQuery,
} from '../_hooks/useHealthQueries';

const defaultBarTextSize = 10;
const minBarTextSize = 5;
const maxBarTextSize = 18;

function isBarTextSize(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= minBarTextSize && value <= maxBarTextSize;
}

export default function HealthDailyPage() {
    const router = useRouter();
    const params = useParams<{ logDate: string }>();
    const logDate = params?.logDate ?? '';
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { handleError } = useHealthError();
    const reorderMeals = useReorderDailyMeals(activeTeamId, username, logDate);
    const removeMeal = useRemoveDailyMeal(activeTeamId, username, logDate);
    const [legacyMealToRemove, setLegacyMealToRemove] = React.useState<MealDisplayRow | null>(null);
    const [weightEditDate, setWeightEditDate] = React.useState<string | null>(null);
    const [actionsAnchor, setActionsAnchor] = React.useState<HTMLButtonElement | null>(null);
    const [barTextSettingsOpen, setBarTextSettingsOpen] = React.useState(false);
    const [barTextSize, setBarTextSize] = useStoredJsonPreference(
        PREF_KEYS.healthNutritionBarTextSize, defaultBarTextSize, isBarTextSize,
    );
    const actionsMenuId = React.useId();
    const barTextSettingsId = React.useId();
    const actionsLabel = tr("Log actions");
    const barTextSettingsLabel = tr("Nutrition bar text size");

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username && logDate);
    const compareFrom = logDate ? monthsBeforeIso(logDate, 1) : '';

    const logQuery = useHealthDailyLogQuery(activeTeamId, username, logDate, queryEnabled);
    const macroRangesQuery = useHealthMacroRangesQuery(queryEnabled);
    const userTargetsQuery = useHealthUserTargetsQuery(activeTeamId, username, queryEnabled);
    const compareLogsQuery = useHealthDailyLogsQuery(
        activeTeamId,
        username,
        compareFrom,
        logDate,
        queryEnabled && Boolean(compareFrom)
    );

    const queryError =
        logQuery.error
        ?? macroRangesQuery.error
        ?? userTargetsQuery.error
        ?? compareLogsQuery.error;

    React.useEffect(() => {
        if (queryError) {
            handleError(queryError);
        }
    }, [queryError, handleError]);

    const log = logQuery.data ?? null;
    const macroRanges = macroRangesQuery.data ?? [];
    const maintenanceCalories = userTargetsQuery.data?.maintenanceCalories ?? 2100;
    const targetFiberGrams = userTargetsQuery.data?.dailyNutrients?.fiberGrams ?? userTargetsQuery.data?.targetFiberGrams ?? 30;
    const hrZoneBpm: HrZoneBpmLimits = userTargetsQuery.data?.hrZoneBpm ?? DEFAULT_HR_ZONE_BPM;
    const cyclingCompareStats = React.useMemo(
        () => computeHealthListStats(compareLogsQuery.data ?? []),
        [compareLogsQuery.data]
    );
    const runningCompareStats = React.useMemo(
        () => computeHealthListStats(compareLogsQuery.data ?? [], 'running'),
        [compareLogsQuery.data]
    );

    const loading =
        !isLoaded
        || (queryEnabled
            && (logQuery.isLoading
                || macroRangesQuery.isLoading
                || userTargetsQuery.isLoading
                || compareLogsQuery.isLoading));

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId || !username || !log) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, px: 1 }}>
                <Paper sx={{ p: 3, maxWidth: 520 }}>
                    <Typography>{tr("Entry not available.")}</Typography>
                </Paper>
            </Box>
        );
    }

    const n = log.nutrition;
    const eatenMeals = dailyLogMealRows(n);
    const dailyNutrientTargets = userTargetsQuery.data?.dailyNutrients;
    const { mealTargets, calorieTargets, dailyTargets, warningTargets, meterTargets } = mealNutritionTargets(
        maintenanceCalories, targetFiberGrams, macroRanges, userTargetsQuery.data,
    );
    const c = log.cycling;
    const run = log.running;

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 }, width: '100%' }}>
            <Stack spacing={2} sx={{ width: '100%' }}>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Typography
                            component="h1"
                            variant="body1"
                            noWrap
                            sx={{ minWidth: 0 }}
                        >
                            📅 {formatDisplayDate(log.logDate)}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: 'nowrap' }}>
                            <Button size="small" variant="outlined" onClick={() => router.push('/health')}>

                                {tr("Back")}
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<RestaurantMenuOutlinedIcon />}
                                aria-label={tr("Add Meal")}
                                onClick={() =>
                                    router.push(`/health/meals?logDate=${encodeURIComponent(logDate)}`)
                                }
                            >
                                <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{tr("Add")}</Box>
                                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{tr("Add Meal")}</Box>
                            </Button>
                            <IconButton
                                size="small"
                                aria-label={actionsLabel}
                                aria-haspopup="menu"
                                aria-expanded={Boolean(actionsAnchor)}
                                aria-controls={actionsAnchor ? actionsMenuId : undefined}
                                onClick={(event) => setActionsAnchor(event.currentTarget)}
                                sx={healthToolbarIconButtonSx}
                            >
                                <SettingsOutlinedIcon fontSize="small" />
                            </IconButton>
                        </Stack>
                    </Stack>
                    <Menu
                        anchorEl={actionsAnchor}
                        open={Boolean(actionsAnchor)}
                        onClose={() => setActionsAnchor(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        slotProps={{ list: { id: actionsMenuId, 'aria-label': actionsLabel } }}
                    >
                        <MenuItem onClick={() => {
                            setActionsAnchor(null);
                            router.push(`/health/${logDate}/edit`);
                        }}>
                            <ListItemIcon>
                                <DataObjectOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            {tr("Edit JSON")}
                        </MenuItem>
                        <Divider component="li" />
                        <MenuItem aria-haspopup="dialog" onClick={() => {
                            setActionsAnchor(null);
                            setBarTextSettingsOpen(true);
                        }}>
                            <ListItemIcon>
                                <FormatSizeOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            {barTextSettingsLabel}
                        </MenuItem>
                        <Divider component="li" />
                        <MenuItem onClick={() => {
                            setActionsAnchor(null);
                            router.push(wizardHref('/health/new/bike', { date: log.logDate, mode: 'update' }));
                        }}>
                            <ListItemIcon>
                                <DirectionsBikeOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            {c ? healthActions.updateBike : healthActions.addBike}
                        </MenuItem>
                        <Divider component="li" />
                        <MenuItem onClick={() => {
                            setActionsAnchor(null);
                            router.push(wizardHref('/health/new/run', { date: log.logDate, mode: 'update' }));
                        }}>
                            <ListItemIcon>
                                <DirectionsRunOutlinedIcon fontSize="small" />
                            </ListItemIcon>
                            {run ? healthActions.updateRun : healthActions.addRun}
                        </MenuItem>
                    </Menu>
                    <Dialog
                        open={barTextSettingsOpen}
                        onClose={() => setBarTextSettingsOpen(false)}
                        aria-labelledby={barTextSettingsId}
                        fullWidth
                        maxWidth="xs"
                    >
                        <DialogTitle id={barTextSettingsId}>{barTextSettingsLabel}</DialogTitle>
                        <DialogContent>
                            <Typography variant="body2" align="center">{barTextSize} px</Typography>
                            <Slider
                                aria-labelledby={barTextSettingsId}
                                getAriaValueText={(value) => `${value} px`}
                                min={minBarTextSize}
                                max={maxBarTextSize}
                                step={1}
                                value={barTextSize}
                                onChange={(_, value) => {
                                    if (isBarTextSize(value)) setBarTextSize(value);
                                }}
                            />
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setBarTextSettingsOpen(false)}>{tr("Close")}</Button>
                        </DialogActions>
                    </Dialog>

                    <Paper
                        component="button"
                        type="button"
                        aria-label={healthActions.setWeightTitle}
                        aria-describedby="daily-weight-value"
                        aria-haspopup="dialog"
                        onClick={() => setWeightEditDate(log.logDate)}
                        variant="outlined"
                        sx={(theme) => ({
                            px: 2,
                            py: 0.75,
                            borderRadius: 2,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            columnGap: 1.5,
                            color: 'text.primary',
                            cursor: 'pointer',
                            bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.06),
                            borderColor: theme.alpha(theme.vars.palette.primary.main, 0.22),
                            '&:hover': { bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.10) },
                            '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
                        })}
                    >
                        <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                            sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 0.25, lineHeight: 1, fontWeight: 600 }}
                        >
                            <span aria-hidden="true">⚖️</span>
                            {tr("Weight")}
                        </Typography>
                        <Typography component="span" id="daily-weight-value" sx={{ lineHeight: 1, whiteSpace: 'nowrap' }}>
                            <Box
                                component="strong"
                                sx={{
                                    '--app-current-text-size': 'calc(var(--app-text-size) * 2.5)',
                                    fontWeight: 700,
                                    fontVariantNumeric: 'tabular-nums',
                                }}
                            >
                                {log.weight ?? '—'}
                            </Box>
                            {log.weight != null && (
                                <Box component="span" sx={{ ml: 0.75, color: 'text.secondary', fontWeight: 600 }}>
                                    kg
                                </Box>
                            )}
                        </Typography>
                    </Paper>
                    {weightEditDate === log.logDate && (
                        <SetWeightDialog
                            key={log.logDate}
                            teamId={activeTeamId}
                            username={username}
                            logDate={log.logDate}
                            weight={log.weight}
                            onClose={() => setWeightEditDate(null)}
                        />
                    )}

                    <HealthLogMetricsTable
                        log={log}
                        macroRanges={macroRanges}
                        maintenanceCalories={maintenanceCalories}
                        targetFiberGrams={targetFiberGrams}
                        mealTargets={mealTargets}
                    />

                    <Divider />

                    <DailyNutrientBadges
                        nutrition={n}
                        savedLog={log}
                        targetFiberGrams={targetFiberGrams}
                        maintenanceCalories={maintenanceCalories}
                        overrides={dailyNutrientTargets}
                    />
                    <DailyNutritionMeters
                        nutrition={n}
                        targets={meterTargets}
                        barTextSize={barTextSize}
                    />
                    <Box sx={{ display: 'grid', gridTemplateColumns: eatenMealGridColumns, columnGap: 0.5 }}>
                        <EatenMealsList
                            key={logDate}
                            meals={eatenMeals}
                            nutrition={{ calorieTargets, dailyTargets, warningTargets, meterTargets }}
                            onRemove={(key) => {
                                const meal = eatenMeals.find((row) => row.key === key);
                                if (meal?.food) removeMeal.mutate(key);
                                else if (meal) setLegacyMealToRemove(meal);
                            }}
                            allowLegacyRemoval
                            removingMeal={removeMeal.isPending ? removeMeal.variables : null}
                            onMove={reorderMeals.mutate}
                            reorderingDisabled={reorderMeals.isPending || removeMeal.isPending}
                        />
                    </Box>
                    {legacyMealToRemove && (
                        <ConfirmDialog
                            open
                            title={tr("Remove {0}?", [legacyMealToRemove.label])}
                            body={tr("This food was recorded as text. Removing it keeps the day's nutrition totals as entered.")}
                            confirmLabel={tr("Remove")}
                            loading={removeMeal.isPending}
                            onCancel={() => setLegacyMealToRemove(null)}
                            onConfirm={() => removeMeal.mutate(legacyMealToRemove.key, {
                                onSuccess: () => setLegacyMealToRemove(null),
                            })}
                        />
                    )}

                    {c && (
                        <>
                            <Divider />
                            <DailyActivityHrZones
                                title={healthSections.cycling}
                                zones={c.hrZones}
                                onEdit={() => router.push(`/health/${logDate}/hr-zones`)}
                            />
                            <CyclingDetailMetrics
                                cycling={c}
                                stats={cyclingCompareStats}
                                hrZoneBpm={hrZoneBpm}
                            />
                        </>
                    )}

                    {run && (
                        <>
                            <Divider />
                            <DailyActivityHrZones
                                title={healthSections.running}
                                zones={run.hrZones}
                                onEdit={() => router.push(
                                    `/health/new/run/hr-zones?date=${encodeURIComponent(logDate)}&mode=update&from=run`
                                )}
                            />
                            <CyclingDetailMetrics
                                cycling={run}
                                stats={runningCompareStats}
                                hrZoneBpm={hrZoneBpm}
                                routesBase="/health/running/routes"
                                compareLabel="runs"
                            />
                        </>
                    )}
            </Stack>
        </Box>
    );
}

function DailyActivityHrZones({ title, zones, onEdit }: {
    title: string;
    zones?: HrZonesSection | null;
    onEdit: () => void;
}) {
    const hasZones = hasHrZoneValues(zones);
    const action = (
        <Button
            size="small"
            variant="outlined"
            onClick={onEdit}
        >
            {hasZones ? healthActions.updateHrZones : healthActions.fillHrZones}
        </Button>
    );

    return (
        <>
            <Box
                sx={{
                    display: { xs: 'flex', md: 'block' },
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Typography variant="subtitle2">{title}</Typography>
                <Box sx={{ display: { xs: 'flex', md: 'none' }, flexShrink: 0 }}>
                    {action}
                </Box>
            </Box>
            <Box>
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1}
                    useFlexGap
                    sx={{
                        alignItems: { xs: 'flex-start', md: 'flex-end' },
                        justifyContent: 'space-between',
                        mb: 1,
                    }}
                >
                    <Typography variant="body2" sx={{ fontWeight: 600, flexShrink: 0 }}>
                        {healthSections.hrZonesMoving}
                    </Typography>
                    {hasZones && (
                        <Box
                            sx={{
                                display: { xs: 'none', md: 'flex' },
                                justifyContent: 'center',
                                flex: 1,
                                minWidth: 0,
                                px: 1,
                            }}
                        >
                            <HrZonesTable zones={zones} />
                        </Box>
                    )}
                    <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%' }}>
                        <HrZonesRow zones={zones} />
                    </Box>
                    <Box sx={{ display: { xs: 'none', md: 'flex' }, flexShrink: 0 }}>
                        {action}
                    </Box>
                </Stack>
                <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                    <HrZonesRow zones={zones} hideTable />
                </Box>
            </Box>
        </>
    );
}
