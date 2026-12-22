'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { useHealthDailyLogQuery } from '../_hooks/useHealthQueries';
import { formatDisplayDate } from '../_utils/dateHelpers';
import { healthActions } from '../_utils/healthUiLabels';
import { wizardHref } from '../new/_utils/wizardParams';
import useHealthError from '@/hooks/useHealthError';
import FoodComparisonTable from './_components/FoodComparisonTable';
import MealsBuilder from './_components/MealsBuilder';
import type { MealJson } from './_utils/mealTotals';

const ISO_LOG_DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function HealthMealsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { handleError } = useHealthError();
    const [mealJson, setMealJson] = React.useState<MealJson>({});

    const logDateParam = searchParams.get('logDate');
    const appendLogDate = logDateParam && ISO_LOG_DATE.test(logDateParam) ? logDateParam : null;
    const appendQueryEnabled = Boolean(
        appendLogDate && isLoaded && isAuthenticated && activeTeamId && username,
    );

    const logQuery = useHealthDailyLogQuery(
        activeTeamId,
        username,
        appendLogDate ?? '',
        appendQueryEnabled,
    );

    React.useEffect(() => {
        setMealJson({});
    }, [appendLogDate]);

    React.useEffect(() => {
        if (logQuery.error) {
            handleError(logQuery.error);
        }
    }, [logQuery.error, handleError]);

    const hasBike = logQuery.data?.cycling != null;
    const hasRun = logQuery.data?.running != null;

    if (!isLoaded) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>
                        {appendLogDate
                            ? tr("Sign in with an active team to build meals.")
                            : tr("Sign in with an active team to compare foods.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    if (!appendLogDate) {
        return <FoodComparisonTable key={activeTeamId} teamId={activeTeamId} />;
    }

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 'none',
                mx: 0,
                p: { xs: 1.5, sm: 2 },
            }}
        >
            <MealsBuilder
                mealJson={mealJson}
                onMealJsonChange={setMealJson}
                existingLog={logQuery.data}
                instantAdd
                autoFocusSearch
                fixedEatenButton
                groupFoodsByInitial
                banner={
                    appendLogDate ? (
                        <Stack spacing={1}>
                            <Stack
                                direction="row"
                                spacing={0.75}
                                useFlexGap
                                sx={{ alignItems: 'stretch' }}
                            >
                                <Typography
                                    variant="subtitle2"
                                    sx={{ display: { xs: 'none', sm: 'block' }, alignSelf: 'center', flex: 1, minWidth: 0, lineHeight: 1.3 }}
                                >
                                    {tr("Adding to")} {formatDisplayDate(appendLogDate)}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    aria-label={tr("Back to entry")}
                                    onClick={() => router.push(`/health/${appendLogDate}`)}
                                    sx={{ flexShrink: 0, minWidth: 0, px: { xs: 1, sm: 1.25 } }}
                                >
                                    <ArrowBackIcon fontSize="small" />
                                </Button>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<DirectionsBikeOutlinedIcon />}
                                    aria-label={hasBike ? healthActions.updateBike : healthActions.addBike}
                                    sx={{
                                        flex: { xs: 1, sm: 'initial' },
                                        px: { xs: 1, sm: 1.25 },
                                        whiteSpace: 'nowrap',
                                    }}
                                    onClick={() =>
                                        router.push(
                                            wizardHref('/health/new/bike', {
                                                date: appendLogDate,
                                                mode: 'update',
                                                from: 'meals',
                                            }),
                                        )
                                    }
                                >
                                    {hasBike ? tr("Update") : tr("Add")}
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<DirectionsRunOutlinedIcon />}
                                    aria-label={hasRun ? healthActions.updateRun : healthActions.addRun}
                                    sx={{
                                        flex: { xs: 1, sm: 'initial' },
                                        px: { xs: 1, sm: 1.25 },
                                        whiteSpace: 'nowrap',
                                    }}
                                    onClick={() =>
                                        router.push(
                                            wizardHref('/health/new/run', {
                                                date: appendLogDate,
                                                mode: 'update',
                                                from: 'meals',
                                            }),
                                        )
                                    }
                                >
                                    {hasRun ? tr("Update") : tr("Add")}
                                </Button>
                            </Stack>
                            {logQuery.isError ? (
                                <Alert severity="error">

                                    {tr("Could not load this day&apos;s log. Foods cannot be added until it loads.")}
                                </Alert>
                            ) : null}
                        </Stack>
                    ) : null
                }
            />
        </Box>
    );
}
