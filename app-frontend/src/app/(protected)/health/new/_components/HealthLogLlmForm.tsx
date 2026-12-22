'use client';

import { translate as tr } from '@/i18n/translate';
import { parseLlmJson } from '@/lib/llmOutput';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import ContentPasteOutlinedIcon from '@mui/icons-material/ContentPasteOutlined';

import type { DailyLogDto, ExerciseSection } from '../../_types/health-types';
import { useHealthDailyLogsPresetQuery } from '../../_hooks/useHealthQueries';
import { buildRouteColorIndexMap, routeDescriptionCellStyle } from '../../cycling/_utils/routeColors';
import { cellSx } from '../../_utils/healthColors';
import {
    applySelectedRoute,
    applySelectedRouteToCyclingJsonText,
    applySelectedRouteToJsonText,
    applySelectedRouteToRunningJsonText,
    applySelectedRunningRoute,
    emptyNutrition,
    normalizeCyclingJson,
    normalizeDailyLogJson,
    normalizeRunningJson,
    uniqueCyclingRouteLabels,
    uniqueRunningRouteLabels,
} from '../../_utils/healthLogLlm';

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

function statusSeverity(message: string): 'warning' | 'info' {
    const lower = message.toLowerCase();
    if (
        lower.includes('could')
        || lower.includes('must')
        || lower.includes('required')
        || lower.includes('invalid')
    ) {
        return 'warning';
    }
    return 'info';
}

type FullProps = {
    variant: 'full';
    teamId: string;
    username: string;
    logDate: string;
    loading: boolean;
    promptText: string;
    submitLabel: string;
    onSubmit: (log: DailyLogDto) => Promise<void>;
};

type ActivityProps = {
    variant: 'cycling' | 'running';
    teamId: string;
    username: string;
    logDate: string;
    loading: boolean;
    promptText: string;
    submitLabel: string;
    initialActivity?: ExerciseSection | null;
    onSubmit: (section: ExerciseSection) => Promise<void>;
};

export default function HealthLogLlmForm(props: FullProps | ActivityProps) {
    const { teamId, username, loading, promptText, submitLabel, variant } = props;
    const initialActivity = props.variant === 'full' ? null : props.initialActivity;
    const initialRoute = initialActivity?.routeDescription ?? null;
    const [requestText, setRequestText] = React.useState(() =>
        initialActivity ? JSON.stringify(initialActivity, null, 2) : ''
    );
    const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
    const [copied, setCopied] = React.useState(false);
    const [selectedRoute, setSelectedRoute] = React.useState(initialRoute);

    const logsQuery = useHealthDailyLogsPresetQuery(teamId, username, '12m', true);
    const routes = React.useMemo(() => {
        const logs = logsQuery.data ?? [];
        const labels = variant === 'running' ? uniqueRunningRouteLabels(logs) : uniqueCyclingRouteLabels(logs);
        return initialRoute && !labels.includes(initialRoute) ? [initialRoute, ...labels] : labels;
    }, [initialRoute, logsQuery.data, variant]);
    const routeColorMap = React.useMemo(
        () => buildRouteColorIndexMap(routes),
        [routes]
    );

    React.useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopyPrompt = React.useCallback(async () => {
        const ok = await copyTextToClipboard(promptText);
        setCopied(ok);
        setStatusMessage(ok ? tr("LLM directions copied.") : tr("Could not copy directions."));
    }, [promptText]);

    const handlePasteJson = React.useCallback(async () => {
        try {
            const text = await navigator.clipboard.readText();
            const next =
                variant === 'cycling'
                    ? applySelectedRouteToCyclingJsonText(text, selectedRoute)
                    : variant === 'running'
                      ? applySelectedRouteToRunningJsonText(text, selectedRoute)
                      : applySelectedRouteToJsonText(text, selectedRoute);
            setRequestText(next);
            setStatusMessage(
                variant === 'cycling'
                    ? tr("Ride JSON pasted.")
                    : variant === 'running'
                      ? tr("Run JSON pasted.")
                      : tr("Daily log JSON pasted.")
            );
        } catch {
            setStatusMessage(tr("Could not read clipboard. Paste into the text field."));
        }
    }, [selectedRoute, variant]);

    const handleSelectRoute = React.useCallback(
        (route: string | null) => {
            setSelectedRoute(route);
            setRequestText((prev) => {
                if (!prev.trim()) return prev;
                return variant === 'cycling'
                    ? applySelectedRouteToCyclingJsonText(prev, route)
                    : variant === 'running'
                      ? applySelectedRouteToRunningJsonText(prev, route)
                      : applySelectedRouteToJsonText(prev, route);
            });
        },
        [variant]
    );

    const handleSubmit = React.useCallback(async () => {
        setStatusMessage(null);
        try {
            const parsed = parseLlmJson(requestText);
            if (variant === 'cycling' || variant === 'running') {
                const section =
                    variant === 'cycling'
                        ? applySelectedRoute(
                              {
                                  logDate: props.logDate,
                                  nutrition: emptyNutrition(),
                                  cycling: normalizeCyclingJson(parsed),
                              },
                              selectedRoute
                          ).cycling
                        : applySelectedRunningRoute(
                              {
                                  logDate: props.logDate,
                                  nutrition: emptyNutrition(),
                                  running: normalizeRunningJson(parsed),
                              },
                              selectedRoute
                          ).running;
                if (!section) {
                    throw new Error(variant === 'cycling' ? tr("Cycling JSON is required.") : tr("Running JSON is required."));
                }
                await props.onSubmit(section);
                return;
            }
            const request = {
                ...applySelectedRoute(normalizeDailyLogJson(parsed), selectedRoute),
                logDate: props.logDate,
            };
            await props.onSubmit(request);
        } catch (e: unknown) {
            setStatusMessage(e instanceof Error ? e.message : tr("Could not save from JSON."));
        }
    }, [props, requestText, selectedRoute, variant]);

    const placeholder =
        variant === 'full'
            ? '{"logDate":"2026-09-02","weight":null,"nutrition":{"caloriesConsumed":1918,"fatGrams":68.5,"proteinGrams":94.2,"carbsGrams":239.1,"fiberGrams":34.8,"dietDescription":"Breakfast, lunch, dinner..."},"cycling":null,"running":null}'
            : '{"caloriesBurned":709,"avgSpeed":18.8,"maxSpeed":46.3,"avgHr":147,"maxHr":170,"hrZones":{"z1":20,"z2":35,"z3":30,"z4":12,"z5":3},"movingTime":"00:48:10","totalTime":"00:54:30","distanceKm":15.12,"elevationGain":227,"caloriesPerMin":10.39,"routeDescription":null}';

    return (
        <Stack spacing={2}>
            <Alert severity="info">
                <Stack spacing={0.5}>
                    <Typography variant="body2">
                        <strong>1.</strong>  {tr("Copy the directions and paste them into the LLM with your details.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>2.</strong>  {tr("Paste the returned JSON below.")}
                    </Typography>
                    <Typography variant="body2">
                        <strong>3.</strong>  {tr("Pick a route from the last 12 months (None is default), then save.")}
                    </Typography>
                </Stack>
            </Alert>

            <Button
                variant="outlined"
                size="small"
                startIcon={<ContentCopyOutlinedIcon />}
                onClick={() => void handleCopyPrompt()}
                sx={{ alignSelf: 'flex-start' }}
            >
                {copied ? tr("Copied") : tr("Copy LLM directions")}
            </Button>

            <TextField
                value={requestText}
                onChange={(e) => setRequestText(e.target.value)}
                label={
                    variant === 'cycling'
                        ? tr("Ride JSON from LLM")
                        : variant === 'running'
                          ? tr("Run JSON from LLM")
                          : tr("Daily log JSON from LLM")
                }
                placeholder={placeholder}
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

            {statusMessage ? (
                <Alert severity={statusSeverity(statusMessage)}>{statusMessage}</Alert>
            ) : null}

            <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.75 }}>

                    {tr("Route (past 12 months)")}
                </Typography>
                {logsQuery.isLoading ? (
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                            {tr("Loading routes…")}
                        </Typography>
                    </Stack>
                ) : (
                    <Stack spacing={0.75}>
                        {logsQuery.isError ? (
                            <Typography variant="body2" sx={{ color: 'warning.main' }}>

                                {tr("Could not load routes from the last 12 months.")}
                            </Typography>
                        ) : null}
                        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                            <Button
                                size="small"
                                variant={selectedRoute == null ? 'contained' : 'outlined'}
                                onClick={() => handleSelectRoute(null)}
                                disabled={loading}
                            >

                                {tr("None")}
                            </Button>
                            {routes.map((route) => {
                                const selected = selectedRoute === route;
                                const routeStyle = routeDescriptionCellStyle(route, routeColorMap);
                                return (
                                    <Button
                                        key={route}
                                        size="small"
                                        variant={selected ? 'contained' : 'outlined'}
                                        onClick={() => handleSelectRoute(route)}
                                        disabled={loading}
                                        sx={{
                                            textTransform: 'none',
                                            ...(selected
                                                ? null
                                                : {
                                                      ...cellSx(routeStyle),
                                                      borderColor: 'divider',
                                                      '&:hover': {
                                                          borderColor: 'text.secondary',
                                                      },
                                                  }),
                                        }}
                                    >
                                        {route}
                                    </Button>
                                );
                            })}
                        </Stack>
                    </Stack>
                )}
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
                <Button
                    variant="outlined"
                    startIcon={<ContentPasteOutlinedIcon />}
                    onClick={() => void handlePasteJson()}
                    disabled={loading}
                >

                    {tr("Paste JSON")}
                </Button>
                <Box sx={{ flex: 1 }} />
                <Button
                    variant="contained"
                    onClick={() => void handleSubmit()}
                    disabled={loading || !requestText.trim()}
                >
                    {loading ? tr("Saving…") : submitLabel}
                </Button>
            </Stack>
        </Stack>
    );
}
