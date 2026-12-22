'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Stack } from '@mui/material';
import toast from 'react-hot-toast';

import { useMeContext } from '@/contexts/me-context';
import useHealthError from '@/hooks/useHealthError';
import type { HealthUiError } from '@/lib/errors/healthErrors';
import { createDailyLog, EXAMPLE_DAILY_LOG_JSON } from '../../_api/health-client';
import JsonLogEditor from '../../_components/JsonLogEditor';
import { invalidateHealthDailyLogCache } from '../../_helpers/invalidateHealthCache';
import type { DailyLogDto } from '../../_types/health-types';
import { hasCyclingData } from '../../cycling/_utils/cyclingHelpers';
import { hasCyclingData as hasRunningData } from '../../running/_utils/cyclingHelpers';
import { DAY_LOG_PRESETS } from '../../_utils/healthLogPresets';
import { useWizardNavigation } from '../_utils/useWizardQuery';

function healthErrorMessage(uiError: HealthUiError | null): string | null {
    if (!uiError) return null;
    return uiError.description ? `${uiError.title} — ${uiError.description}` : uiError.title;
}

const presetRowBtnSx = {
    minWidth: 'auto',
    px: { xs: 0.6, sm: 1 },
    fontSize: { xs: '0.7rem', sm: '0.8125rem' },
    lineHeight: 1.25,
    whiteSpace: 'nowrap',
    flexShrink: 0,
} as const;

export default function HealthNewJsonPage() {
    const queryClient = useQueryClient();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const { uiError, clearError, handleError } = useHealthError();
    const { query, pushStep, router } = useWizardNavigation();
    const [presetApplyVersion, setPresetApplyVersion] = React.useState(0);
    const [presetJson, setPresetJson] = React.useState<string | null>(null);

    const initialJson = React.useMemo(() => {
        try {
            const obj = JSON.parse(EXAMPLE_DAILY_LOG_JSON) as DailyLogDto;
            obj.logDate = query.date;
            return JSON.stringify(obj, null, 2);
        } catch {
            return EXAMPLE_DAILY_LOG_JSON;
        }
    }, [query.date]);

    const saveMutation = useMutation({
        mutationFn: async (body: DailyLogDto) => {
            if (!activeTeamId || !username) throw new Error(tr("Missing team or user"));
            return createDailyLog(activeTeamId, username, { ...body, logDate: query.date });
        },
        onSuccess: async (saved) => {
            if (activeTeamId && username) {
                await invalidateHealthDailyLogCache(queryClient, activeTeamId, username, saved.logDate);
            }
            toast.success(tr("Entry created"));
            if (hasCyclingData(saved)) {
                pushStep('/health/new/bike/hr-zones', { mode: 'update', from: 'json' });
            } else if (hasRunningData(saved)) {
                pushStep('/health/new/run/hr-zones', { mode: 'update', from: 'json' });
            } else {
                router.push(`/health/${saved.logDate}`);
            }
        },
        onError: (e: unknown) => {
            handleError(e);
        },
    });

    if (!activeTeamId || !username) {
        return null;
    }

    return (
        <JsonLogEditor
            titleActions={
                <Stack
                    direction="row"
                    useFlexGap
                    sx={{
                        flexWrap: 'nowrap',
                        gap: { xs: 0.35, sm: 0.5 },
                        width: '100%',
                        alignItems: 'center',
                        overflowX: 'auto',
                        justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                    }}
                >
                    {DAY_LOG_PRESETS.map((preset) => (
                        <Button
                            key={preset.id}
                            type="button"
                            size="small"
                            variant="outlined"
                            sx={{ ...presetRowBtnSx, ...preset.buttonSx }}
                            onClick={() => {
                                setPresetJson(preset.build(query.date));
                                setPresetApplyVersion((v) => v + 1);
                            }}
                        >
                            {preset.label}
                        </Button>
                    ))}
                </Stack>
            }
            initialJson={initialJson}
            appliedJson={
                presetApplyVersion > 0 && presetJson
                    ? { version: presetApplyVersion, text: presetJson }
                    : null
            }
            submitLabel={tr("Create")}
            copyExample={{ label: tr("Copy JSON"), text: initialJson }}
            loading={saveMutation.isPending}
            error={healthErrorMessage(uiError)}
            onSubmit={async (parsed) => {
                clearError();
                await saveMutation.mutateAsync(parsed as DailyLogDto);
            }}
        />
    );
}
