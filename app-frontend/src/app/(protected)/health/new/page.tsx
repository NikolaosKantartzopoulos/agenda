'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Card,
    CardActionArea,
    CardContent,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import DataObjectOutlinedIcon from '@mui/icons-material/DataObjectOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { healthKeys } from '../_helpers/healthKeys';
import { healthActions, healthPageTitles } from '../_utils/healthUiLabels';
import { fetchDailyLogOrNull } from './_utils/upsertDailyLog';
import { useWizardQuery } from './_utils/useWizardQuery';
import { wizardHref, type WizardMode } from './_utils/wizardParams';

const CREATE_ENTRYPOINTS = [
    {
        href: '/health/new/meals',
        get title() { return healthPageTitles.newLogMeals; },
        get description() { return tr("Build food from your meal catalog, then finish or continue to a ride or a run."); },
        icon: <RestaurantMenuOutlinedIcon />,
    },
    {
        href: '/health/new/bike',
        get title() { return healthPageTitles.newLogBike; },
        get description() { return tr("Paste ride JSON from an LLM, pick a route, then fill heart-rate zones."); },
        icon: <DirectionsBikeOutlinedIcon />,
    },
    {
        href: '/health/new/run',
        get title() { return healthPageTitles.newLogRun; },
        get description() { return tr("Paste run JSON from an LLM, pick a route, then fill heart-rate zones."); },
        icon: <DirectionsRunOutlinedIcon />,
    },
    {
        href: '/health/new/llm',
        get title() { return healthPageTitles.newLogLlm; },
        get description() { return tr("Paste a full daily log from an LLM, including optional cycling and running. Pick a route from the last 12 months."); },
        icon: <AutoFixHighOutlinedIcon />,
    },
    {
        href: '/health/new/json',
        get title() { return healthPageTitles.newLogJson; },
        get description() { return tr("Edit the full daily-log JSON, with day presets."); },
        icon: <DataObjectOutlinedIcon />,
    },
] as const;

export default function HealthNewEntryPage() {
    const router = useRouter();
    const { isLoaded, isAuthenticated, activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const query = useWizardQuery();

    const existenceQuery = useQuery({
        queryKey: [...healthKeys.dailyLog(activeTeamId ?? 'missing', username ?? 'missing', query.date), 'optional'],
        queryFn: ({ signal }) => fetchDailyLogOrNull(activeTeamId!, username!, query.date, { signal }),
        enabled: Boolean(isLoaded && isAuthenticated && activeTeamId && username && query.date),
        placeholderData: undefined,
        staleTime: 0,
        refetchOnMount: 'always',
        retry: false,
    });

    const log = existenceQuery.data;
    const checkingDate = existenceQuery.isPending || existenceQuery.isFetching;
    const mode: WizardMode | null = existenceQuery.isSuccess && !checkingDate
        ? (log ? 'update' : 'insert')
        : null;

    React.useEffect(() => {
        if (mode && mode !== query.mode) {
            router.replace(wizardHref('/health/new', { date: query.date, mode }));
        }
    }, [mode, query.date, query.mode, router]);

    const entrypoints = mode === 'update' && log ? [
        {
            href: `/health/meals?logDate=${encodeURIComponent(log.logDate)}`,
            title: healthActions.addMeals,
            icon: <RestaurantMenuOutlinedIcon />,
        },
        {
            href: wizardHref('/health/new/bike', { date: log.logDate, mode }),
            title: log.cycling ? healthActions.updateBike : healthActions.addBike,
            icon: <DirectionsBikeOutlinedIcon />,
        },
        {
            href: wizardHref('/health/new/run', { date: log.logDate, mode }),
            title: log.running ? healthActions.updateRun : healthActions.addRun,
            icon: <DirectionsRunOutlinedIcon />,
        },
        {
            href: `/health/${log.logDate}`,
            title: tr("View daily log"),
            icon: <CalendarTodayOutlinedIcon />,
        },
    ] : mode === 'insert' ? CREATE_ENTRYPOINTS.map((item) => ({
        ...item,
        href: wizardHref(item.href, { date: query.date, mode }),
    })) : [];

    if (!isLoaded && !userContextData) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    return (
        <Box sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1.5, sm: 2 }, maxWidth: 900, mx: 'auto' }}>
            <Stack spacing={2} useFlexGap>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={{ xs: 1, sm: 1.5 }}
                    useFlexGap
                    sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
                >
                    <Stack
                        direction="row"
                        spacing={{ xs: 1, sm: 1.5 }}
                        sx={(theme) => ({
                            alignItems: 'flex-start',
                            '& .MuiInputBase-root, & .MuiToggleButton-root': { height: 40 },
                            [theme.breakpoints.down('sm')]: {
                                '& .MuiToggleButton-root': { px: 0.5 },
                            },
                        })}
                    >
                        <DateTimeField
                            type="date"
                            size="small"
                            label={tr("Date")}
                            value={query.date}
                            onValueChange={(date) => router.replace(wizardHref('/health/new', { date, mode: query.mode }))}
                            sx={{ minWidth: 0, flex: { xs: 1, sm: 'none' }, width: { sm: 200 } }}
                        />
                        <ToggleButtonGroup
                            exclusive
                            size="small"
                            value={mode}
                            sx={{ flexShrink: 0 }}
                        >
                            <ToggleButton value="insert" disabled={mode !== 'insert'}>
                                {tr("Insert")}
                            </ToggleButton>
                            <ToggleButton value="update" disabled={mode !== 'update'}>
                                {tr("Update")}
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Stack>
                    {checkingDate ? <LoadingSpinner inline size={20} /> : null}
                    <Typography
                        variant="body2"
                        sx={{
                            color: 'text.secondary',
                            display: mode === 'insert' ? { xs: 'none', sm: 'block' } : undefined,
                        }}
                    >
                        {existenceQuery.isError
                            ? tr("Could not check this date.")
                            : mode === 'update'
                              ? tr("A log for this date already exists.")
                              : mode === 'insert'
                                ? (
                                    <>
                                        {tr("No log for this date yet.")}
                                        <br />
                                        {tr("Continuing will create one.")}
                                    </>
                                )
                                : null}
                    </Typography>
                </Stack>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 1.5,
                    }}
                >
                    {entrypoints.map((item) => (
                        <Card key={item.href} variant="outlined">
                            <CardActionArea
                                onClick={() => router.push(item.href)}
                                sx={{ height: '100%', alignItems: 'stretch' }}
                            >
                                <CardContent>
                                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 'description' in item ? 0.75 : 0 }}>
                                        {item.icon}
                                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                            {item.title}
                                        </Typography>
                                    </Stack>
                                    {'description' in item && (
                                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                            {item.description}
                                        </Typography>
                                    )}
                                </CardContent>
                            </CardActionArea>
                        </Card>
                    ))}
                </Box>
            </Stack>
        </Box>
    );
}
