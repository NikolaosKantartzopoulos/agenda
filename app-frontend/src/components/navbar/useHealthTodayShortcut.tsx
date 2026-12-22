'use client';

import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import DirectionsBikeOutlinedIcon from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import MonitorWeightOutlinedIcon from '@mui/icons-material/MonitorWeightOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';

import SetWeightDialog from '@/app/(protected)/health/_components/SetWeightDialog';
import { healthKeys } from '@/app/(protected)/health/_helpers/healthKeys';
import type { DailyLogDto } from '@/app/(protected)/health/_types/health-types';
import { fetchDailyLogOrNull } from '@/app/(protected)/health/new/_utils/upsertDailyLog';
import { wizardHref } from '@/app/(protected)/health/new/_utils/wizardParams';
import { useMeContext } from '@/contexts/me-context';
import { translate as tr } from '@/i18n/translate';

type HealthAction = 'today' | 'meals' | 'bike' | 'run' | 'weight';

export function useHealthTodayShortcut() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const { username, timezone } = userContextData?.currentUser ?? {};
    const [logStatus, setLogStatus] = React.useState<{
        teamId: string;
        username: string;
        date: string;
        exists: boolean;
    } | null>(null);
    const [weightEditor, setWeightEditor] = React.useState<{
        teamId: string;
        username: string;
        date: string;
        weight: number | null;
        hasLog: boolean;
    } | null>(null);
    const latestRequest = React.useRef(0);
    const lookup = React.useRef<{
        teamId: string;
        username: string;
        date: string;
        startedAt: number;
        promise: Promise<DailyLogDto | null>;
    } | null>(null);

    const today = () => new Intl.DateTimeFormat('sv-SE', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());

    function lookupLog(date: string) {
        if (!activeTeamId || !username) return Promise.resolve(null);
        const current = lookup.current;
        if (
            current?.teamId === activeTeamId && current.username === username
            && current.date === date && Date.now() - current.startedAt < 1500
        ) {
            return current.promise;
        }

        const promise = fetchDailyLogOrNull(activeTeamId, username, date)
            .then((log) => {
                if (log) queryClient.setQueryData(healthKeys.dailyLog(activeTeamId, username, date), log);
                if (lookup.current?.promise === promise) {
                    setLogStatus({ teamId: activeTeamId, username, date, exists: log !== null });
                }
                return log;
            })
            .catch((error: unknown) => {
                if (lookup.current?.promise === promise) {
                    lookup.current = null;
                    setLogStatus(null);
                }
                throw error;
            });
        lookup.current = { teamId: activeTeamId, username, date, startedAt: Date.now(), promise };
        return promise;
    }

    async function open(action: HealthAction | 'shortcut') {
        if ((!activeTeamId || !username) && action !== 'shortcut' && action !== 'today') return;
        const request = ++latestRequest.current;
        try {
            const date = today();
            const log = await lookupLog(date);
            if (request !== latestRequest.current) return;

            switch (action) {
                case 'today':
                    router.push(log ? `/health/${date}` : '/health/new');
                    break;
                case 'meals':
                case 'shortcut':
                    router.push(log
                        ? `/health/meals?logDate=${encodeURIComponent(date)}`
                        : action === 'shortcut' ? '/health/new' : wizardHref('/health/new/meals', { date, mode: 'insert' }));
                    break;
                case 'bike':
                case 'run': {
                    const activity = action === 'bike' ? log?.cycling : log?.running;
                    router.push(wizardHref(`/health/new/${action}`, { date, mode: activity ? 'update' : 'insert' }));
                    break;
                }
                case 'weight':
                    if (!activeTeamId || !username) return;
                    setWeightEditor({
                        teamId: activeTeamId,
                        username,
                        date,
                        weight: log?.weight ?? null,
                        hasLog: Boolean(log),
                    });
                    break;
            }
        } catch {
            if (request === latestRequest.current) toast.error(tr("Could not check today’s health log"));
        }
    }

    const todayLogIsMissing = logStatus?.exists === false
        && logStatus.teamId === activeTeamId && logStatus.username === username && logStatus.date === today();

    return {
        openHealthToday: () => void open('shortcut'),
        prepareHealthToday: () => { void lookupLog(today()).catch(() => undefined); },
        actions: [
            {
                label: todayLogIsMissing ? tr("New log") : tr("Today"),
                icon: <TodayOutlinedIcon fontSize="small" />,
                dividerAfter: true,
                onSelect: () => void open('today'),
            },
            {
                label: tr("Add Meal"),
                icon: <RestaurantOutlinedIcon fontSize="small" />,
                onSelect: () => void open('meals'),
            },
            {
                label: tr("Cycling"),
                icon: <DirectionsBikeOutlinedIcon fontSize="small" />,
                onSelect: () => void open('bike'),
            },
            {
                label: tr("Run"),
                icon: <DirectionsRunOutlinedIcon fontSize="small" />,
                onSelect: () => void open('run'),
                dividerAfter: true,
            },
            {
                label: tr("Set weight"),
                icon: <MonitorWeightOutlinedIcon fontSize="small" />,
                onSelect: () => void open('weight'),
            },
        ],
        dialog: weightEditor && weightEditor.teamId === activeTeamId && weightEditor.username === username && (
            <SetWeightDialog
                teamId={weightEditor.teamId}
                username={weightEditor.username}
                logDate={weightEditor.date}
                weight={weightEditor.weight}
                allowCreate={!weightEditor.hasLog}
                onClose={() => setWeightEditor(null)}
            />
        ),
    };
}
