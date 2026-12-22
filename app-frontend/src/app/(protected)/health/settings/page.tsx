'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Paper,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import {
    replaceMacroRanges,
    upsertUserTargets,
} from '../_api/health-client';
import HrZoneBpmSettings from '../_components/HrZoneBpmSettings';
import DailyNutrientSettings from './DailyNutrientSettings';
import MacroRangesColorTable from '../_components/MacroRangesColorTable';
import type {
    DailyNutrientTargets,
    HrZoneBpmLimits,
    UpdateMacroRangesRequest,
} from '../_types/health-types';
import { cellSx, HEALTH_CELL } from '../_utils/healthColors';
import { copyHealthSettingsJson } from '../_utils/healthJsonClipboard';
import { DEFAULT_HR_ZONE_BPM } from '../_utils/hrZoneBpm';
import LoadingSpinner from '@/components/LoadingSpinner';
import { healthActions, healthHints, healthSections } from '../_utils/healthUiLabels';
import { invalidateHealthSettingsCache } from '../_helpers/invalidateHealthCache';
import { useHealthMacroRangesQuery, useHealthUserTargetsQuery } from '../_hooks/useHealthQueries';

export default function HealthSettingsPage() {
    const queryClient = useQueryClient();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;

    const queryEnabled = Boolean(isLoaded && isAuthenticated && activeTeamId && username);
    const userTargetsQuery = useHealthUserTargetsQuery(activeTeamId, username, queryEnabled);
    const macroRangesQuery = useHealthMacroRangesQuery(queryEnabled);

    const [maintenanceCalories, setMaintenanceCalories] = React.useState('');
    const [targetFiberGrams, setTargetFiberGrams] = React.useState('');
    const [targetsActive, setTargetsActive] = React.useState(true);
    const [hrZoneBpm, setHrZoneBpm] = React.useState<HrZoneBpmLimits>(DEFAULT_HR_ZONE_BPM);
    const [macroJson, setMacroJson] = React.useState('');
    const [macroJsonError, setMacroJsonError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const targets = userTargetsQuery.data;
        if (!targets) return;
        setMaintenanceCalories(String(targets.maintenanceCalories));
        setTargetFiberGrams(String(targets.targetFiberGrams));
        setTargetsActive(targets.active);
        setHrZoneBpm(targets.hrZoneBpm ?? DEFAULT_HR_ZONE_BPM);
    }, [userTargetsQuery.data]);

    React.useEffect(() => {
        const ranges = macroRangesQuery.data;
        if (!ranges) return;
        setMacroJson(JSON.stringify({ ranges }, null, 2));
    }, [macroRangesQuery.data]);

    const loading =
        !isLoaded
        || (queryEnabled && (userTargetsQuery.isLoading || macroRangesQuery.isLoading));

    const loadError =
        userTargetsQuery.error instanceof Error
            ? userTargetsQuery.error.message
            : macroRangesQuery.error instanceof Error
              ? macroRangesQuery.error.message
              : null;

    const saveTargetsMutation = useMutation({
        mutationFn: async (scope: 'all' | 'hrOnly') => {
            if (!activeTeamId || !username) {
                throw new Error(tr("Missing team or user"));
            }
            const maintenance = Number(maintenanceCalories);
            const fiber = Number(targetFiberGrams);
            if (scope === 'all') {
                if (!Number.isFinite(maintenance) || maintenance <= 0) {
                    throw new Error(tr("Maintenance calories must be a positive number"));
                }
                if (!Number.isFinite(fiber) || fiber < 0) {
                    throw new Error(tr("Target fiber must be zero or greater"));
                }
            }
            const limits = hrZoneBpm;
            const bpmValues = [
                limits.z1MaxBpm,
                limits.z2MaxBpm,
                limits.z3MaxBpm,
                limits.z4MaxBpm,
                limits.z5MaxBpm,
            ];
            if (bpmValues.some((v) => !Number.isFinite(v) || v <= 0)) {
                throw new Error(tr("Each HR zone must be a positive BPM"));
            }
            if (
                !(
                    limits.z1MaxBpm < limits.z2MaxBpm
                    && limits.z2MaxBpm < limits.z3MaxBpm
                    && limits.z3MaxBpm < limits.z4MaxBpm
                    && limits.z4MaxBpm < limits.z5MaxBpm
                )
            ) {
                throw new Error(tr("HR zone BPM limits must be strictly increasing (Z1 < Z2 < … < Z5)"));
            }

            const savedMaintenance =
                userTargetsQuery.data?.maintenanceCalories
                ?? (Number.isFinite(maintenance) && maintenance > 0 ? maintenance : 2100);
            const savedFiber =
                userTargetsQuery.data?.targetFiberGrams
                ?? (Number.isFinite(fiber) && fiber >= 0 ? fiber : 30);

            return upsertUserTargets(activeTeamId, username, {
                maintenanceCalories:
                    scope === 'all' && Number.isFinite(maintenance) && maintenance > 0
                        ? maintenance
                        : savedMaintenance,
                targetFiberGrams:
                    scope === 'all' && Number.isFinite(fiber) && fiber >= 0 ? fiber : savedFiber,
                active: targetsActive,
                hrZoneBpm: limits,
            });
        },
        onSuccess: async (_updated, scope) => {
            if (activeTeamId && username) {
                await invalidateHealthSettingsCache(queryClient, activeTeamId, username);
            }
            toast.success(scope === 'hrOnly' ? tr("HR zones saved") : tr("Settings saved"));
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Failed to save settings"));
        },
    });

    const saveMacrosMutation = useMutation({
        mutationFn: async (parsed: UpdateMacroRangesRequest) => replaceMacroRanges(parsed),
        onSuccess: async () => {
            if (activeTeamId && username) {
                await invalidateHealthSettingsCache(queryClient, activeTeamId, username);
            }
            toast.success(tr("Macro ranges saved"));
        },
        onError: (e: unknown) => {
            setMacroJsonError(e instanceof Error ? e.message : tr("Failed to save macro ranges"));
        },
    });

    const saveDailyNutrientsMutation = useMutation({
        mutationFn: async (dailyNutrients: DailyNutrientTargets) => {
            const targets = userTargetsQuery.data;
            if (!activeTeamId || !username || !targets) {
                throw new Error(tr("Missing team or user"));
            }
            return upsertUserTargets(activeTeamId, username, {
                maintenanceCalories: targets.maintenanceCalories,
                targetFiberGrams: targets.targetFiberGrams,
                dailyNutrients,
            });
        },
        onSuccess: async () => {
            if (activeTeamId && username) {
                await invalidateHealthSettingsCache(queryClient, activeTeamId, username);
            }
            toast.success(tr("Settings saved"));
        },
        onError: (e: unknown) => {
            toast.error(e instanceof Error ? e.message : tr("Failed to save settings"));
        },
    });

    const handleSaveMacroJson = async () => {
        setMacroJsonError(null);
        let parsed: UpdateMacroRangesRequest;
        try {
            parsed = JSON.parse(macroJson) as UpdateMacroRangesRequest;
            if (!Array.isArray(parsed.ranges) || parsed.ranges.length === 0) {
                throw new Error(tr("Body must include a non-empty \"ranges\" array"));
            }
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : tr("Invalid JSON");
            setMacroJsonError(msg);
            return;
        }
        await saveMacrosMutation.mutateAsync(parsed);
    };

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId || !username) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, px: 1 }}>
                <Paper sx={{ p: 3, maxWidth: 480 }}>
                    <Typography variant="body1">{tr("Not available")}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                        {tr("Sign in with an active team to view health settings.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    const targets = userTargetsQuery.data ?? null;
    const macroRanges = macroRangesQuery.data ?? [];

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 }, width: '100%' }}>
            <Stack spacing={{ xs: 1.5, md: 2 }} sx={{ width: '100%', maxWidth: 1120 }}>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ContentCopyIcon />}
                        disabled={!targets || macroRanges.length === 0}
                        onClick={() => targets && void copyHealthSettingsJson(targets, macroRanges)}
                        sx={{ alignSelf: { xs: 'stretch', sm: 'flex-end' }, whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                        {healthActions.copySettingsJson}
                    </Button>

                    {loadError ? <Alert severity="error">{loadError}</Alert> : null}

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.9fr) minmax(0, 1.1fr)' },
                            gap: 2,
                            alignItems: 'stretch',
                        }}
                    >
                    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '3px solid', borderTopColor: 'success.main' }}>
                        <Typography component="h2" variant="body1" gutterBottom>
                            {healthSections.yourTargets}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                            {healthHints.targets}
                        </Typography>
                        <Stack
                            direction="row"
                            useFlexGap
                            spacing={{ xs: 1, sm: 1.5 }}
                            sx={{
                                display: { xs: 'grid', sm: 'flex' },
                                gridTemplateColumns: 'repeat(2, minmax(0, 1fr)) auto',
                                alignItems: { xs: 'center', sm: 'flex-end' },
                                flexWrap: 'wrap',
                            }}
                        >
                            <TextField
                                label={isMobile ? tr("Calories") : tr("Maintenance calories")}
                                type="number"
                                size="small"
                                value={maintenanceCalories}
                                onChange={(e) => setMaintenanceCalories(e.target.value)}
                                sx={{
                                    flex: '1 1 180px',
                                    minWidth: { xs: 0, sm: 160 },
                                    '& .MuiInputBase-root': {
                                        ...cellSx(HEALTH_CELL.green),
                                    },
                                }}
                            />
                            <TextField
                                label={isMobile ? tr("Fiber (g)") : tr("Target fiber (g)")}
                                type="number"
                                size="small"
                                value={targetFiberGrams}
                                onChange={(e) => setTargetFiberGrams(e.target.value)}
                                sx={{ flex: '1 1 140px', minWidth: { xs: 0, sm: 130 } }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={targetsActive}
                                        onChange={(e) => setTargetsActive(e.target.checked)}
                                        sx={{ [theme.breakpoints.down('sm')]: { p: 0.75 } }}
                                    />
                                }
                                label={tr("Active")}
                                sx={{ [theme.breakpoints.down('sm')]: { mx: 0 } }}
                            />
                        </Stack>
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 1, sm: 1.5 } }}>
                            <Button
                                variant="contained"
                                sx={{ [theme.breakpoints.down('sm')]: { px: 1 } }}
                                onClick={() => void saveTargetsMutation.mutateAsync('all')}
                                disabled={saveTargetsMutation.isPending || saveDailyNutrientsMutation.isPending}
                            >
                                {saveTargetsMutation.isPending ? tr("Saving…") : tr("Save calories & fiber")}
                            </Button>
                        </Box>
                        {targets ? (
                            <Typography
                                variant="caption"
                                sx={{ color: 'text.secondary', mt: 1, display: 'block' }}
                            >

                                {tr("Saved:")} {targets.maintenanceCalories}  {tr("kcal maintenance ·")}{' '}
                                {targets.targetFiberGrams}{tr("g fiber ·")}{' '}
                                {targets.active ? 'active' : 'inactive'}
                                {targets.hrZoneBpm ? (
                                    <>
                                        {' '}

                                        {tr("· HR Z1–Z5 max:")} {targets.hrZoneBpm.z1MaxBpm},{' '}
                                        {targets.hrZoneBpm.z2MaxBpm}, {targets.hrZoneBpm.z3MaxBpm},{' '}
                                        {targets.hrZoneBpm.z4MaxBpm}, {targets.hrZoneBpm.z5MaxBpm}
                                    </>
                                ) : null}
                            </Typography>
                        ) : null}
                    </Paper>

                    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '3px solid', borderTopColor: 'warning.main' }}>
                        <DailyNutrientSettings
                            key={`${activeTeamId}:${username}`}
                            maintenanceCalories={targets?.maintenanceCalories ?? 2100}
                            targetFiberGrams={targets?.targetFiberGrams ?? 30}
                            saved={targets?.dailyNutrients}
                            disabled={!targets || saveDailyNutrientsMutation.isPending || saveTargetsMutation.isPending}
                            onSave={(values) => saveDailyNutrientsMutation.mutate(values)}
                        />
                    </Paper>
                    </Box>

                    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '3px solid', borderTopColor: 'info.main' }}>
                        <HrZoneBpmSettings
                            limits={hrZoneBpm}
                            onChange={setHrZoneBpm}
                            onSave={() => void saveTargetsMutation.mutateAsync('hrOnly')}
                            saving={saveTargetsMutation.isPending || saveDailyNutrientsMutation.isPending}
                        />
                    </Paper>

                    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '3px solid', borderTopColor: 'secondary.main' }}>
                        <Typography component="h2" variant="body1" gutterBottom>
                            {healthSections.macroRanges}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                            {healthHints.macroRanges}
                        </Typography>
                        <MacroRangesColorTable ranges={macroRanges} />
                    </Paper>

                    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '3px solid', borderTopColor: 'text.secondary' }}>
                        <Typography variant="subtitle2" gutterBottom>
                            {healthSections.editMacroJson}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>

                            {tr("Full replace: send the complete")}{' '}
                            <code>{`{ "ranges": [ ... ] }`}</code>  {tr("body. Include")} <code>id</code>  {tr("on existing rows; omit ids only for new tiers.")}
                        </Typography>
                        {macroJsonError ? (
                            <Alert severity="error" sx={{ mb: 1 }}>
                                {macroJsonError}
                            </Alert>
                        ) : null}
                        <TextField
                            multiline
                            minRows={12}
                            maxRows={28}
                            fullWidth
                            value={macroJson}
                            onChange={(e) => setMacroJson(e.target.value)}
                            slotProps={{
                                input: {
                                    sx: { fontFamily: 'monospace', fontSize: '0.85rem' },
                                },
                            }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                            <Button
                                variant="contained"
                                onClick={() => void handleSaveMacroJson()}
                                disabled={saveMacrosMutation.isPending}
                            >
                                {saveMacrosMutation.isPending ? tr("Saving…") : tr("Save macro ranges")}
                            </Button>
                        </Box>
                    </Paper>
            </Stack>
        </Box>
    );
}
