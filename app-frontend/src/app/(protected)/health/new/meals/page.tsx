'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import MealsBuilder from '../../meals/_components/MealsBuilder';
import { dailyMealMutationScope } from '../../meals/_hooks/useDailyMealMutations';
import { dailyLogFromMealJson, mealJsonHasEntries, type MealJson } from '../../meals/_utils/mealTotals';
import { healthKeys } from '../../_helpers/healthKeys';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import { fetchDailyLogOrNull, persistDailyLog } from '../_utils/upsertDailyLog';
import { useWizardNavigation } from '../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

export default function HealthNewMealsPage() {
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { handleError, clearError, uiError } = useHealthError();
    const { query, pushStep, router } = useWizardNavigation();
    const [mealJson, setMealJson] = React.useState<MealJson>({});
    const hasMealEntries = mealJsonHasEntries(mealJson);

    const existingQuery = useQuery({
        queryKey: [...healthKeys.dailyLog(activeTeamId ?? 'missing', username ?? 'missing', query.date), 'optional'],
        queryFn: ({ signal }) => fetchDailyLogOrNull(activeTeamId!, username!, query.date, { signal }),
        enabled: Boolean(isLoaded && isAuthenticated && activeTeamId && username && query.date),
        retry: false,
    });

    const saveMutation = useMutation({
        scope: dailyMealMutationScope(activeTeamId, username, query.date),
        mutationFn: async () => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            return persistDailyLog(activeTeamId, username, query.date, (existing) =>
                dailyLogFromMealJson(query.date, mealJson, existing)
            );
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(query.mode === 'update' || existingQuery.data ? tr("Meals added to day") : tr("Entry created"));
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    const persistMeals = async () => {
        clearError();
        return saveMutation.mutateAsync();
    };

    const saveLabel = saveMutation.isPending ? tr("Saving…") : tr("Save and done");
    const bikeLabel = tr("Continue to bike");
    const runLabel = tr("Continue to run");

    return (
        <Box sx={{ width: '100%', p: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2}>
                {healthErrorMessage(uiError) ? (
                    <Alert severity="error">{healthErrorMessage(uiError)}</Alert>
                ) : null}
                <MealsBuilder
                    mealJson={mealJson}
                    onMealJsonChange={setMealJson}
                    existingLog={existingQuery.data ?? null}
                    logDate={query.date}
                    savingDraft={saveMutation.isPending}
                    groupFoodsByInitial
                    fullScreenFoodPreviewOnMobile
                    banner={
                        <Stack
                            direction="row"
                            spacing={1}
                            useFlexGap
                            sx={{
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <Typography
                                variant="caption"
                                sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}
                            >
                                {tr("Save and go to logs, or continue to a ride or a run.")}
                            </Typography>
                            <Stack
                                direction="row"
                                useFlexGap
                                spacing={{ xs: 0.5, sm: 1 }}
                                sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    containerType: { xs: 'inline-size', sm: 'normal' },
                                    flexShrink: 0,
                                    '& > .MuiButton-root': {
                                        flexGrow: { xs: 1, sm: 0 },
                                        minWidth: 0,
                                        minHeight: 32,
                                        px: { xs: 0.25, sm: 1.5 },
                                        py: 0.25,
                                        whiteSpace: 'nowrap',
                                        letterSpacing: { xs: 0 },
                                        fontSize: {
                                            xs: 'min(calc(var(--app-small-text-size) * var(--app-font-size-scale, 1)), 3.05cqi) !important',
                                        },
                                    },
                                }}
                            >
                                <Button
                                    variant="outlined"
                                    disabled={!hasMealEntries || saveMutation.isPending}
                                    onClick={() => {
                                        void persistMeals()
                                            .then((saved) => {
                                                if (saved) {
                                                    pushStep('/health/new/bike', { mode: 'update', from: 'meals' });
                                                }
                                            })
                                            .catch(() => undefined);
                                    }}
                                >
                                    {bikeLabel}
                                </Button>
                                <Button
                                    variant="outlined"
                                    disabled={!hasMealEntries || saveMutation.isPending}
                                    onClick={() => {
                                        void persistMeals()
                                            .then((saved) => {
                                                if (saved) {
                                                    pushStep('/health/new/run', { mode: 'update', from: 'meals' });
                                                }
                                            })
                                            .catch(() => undefined);
                                    }}
                                >
                                    {runLabel}
                                </Button>
                                <Button
                                    variant="contained"
                                    loading={saveMutation.isPending}
                                    disabled={!hasMealEntries}
                                    onClick={() => {
                                        void persistMeals()
                                            .then((saved) => {
                                                if (saved) router.push('/health');
                                            })
                                            .catch(() => undefined);
                                    }}
                                >
                                    {saveLabel}
                                </Button>
                            </Stack>
                        </Stack>
                    }
                />
            </Stack>
        </Box>
    );
}
