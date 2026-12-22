import { translate as tr } from '@/i18n/translate';
import toast from 'react-hot-toast';

import type { CyclingAggregateStats } from '../cycling/_utils/cyclingHelpers';
import type {
    CyclingSection,
    DailyLogDto,
    MacroRangeDto,
    UserTargetsDto,
} from '../_types/health-types';
import {
    buildCyclingAiExport,
    buildHealthExportSettings,
    buildHealthLogsAiExport,
    type HealthExportSettings,
} from './healthAiExport';

export type { HealthExportSettings };
export { buildHealthExportSettings };

export type HealthSettingsJsonExport = {
    settings: HealthExportSettings;
};

export async function copyHealthSettingsJson(
    userTargets: UserTargetsDto,
    macroRanges: MacroRangeDto[]
): Promise<void> {
    const payload: HealthSettingsJsonExport = {
        settings: buildHealthExportSettings(userTargets, macroRanges),
    };
    if (await writeJsonToClipboard(payload)) {
        toast.success(tr("Copied settings JSON"));
    } else {
        toast.error(tr("Failed to copy JSON"));
    }
}

async function writeJsonToClipboard(payload: unknown, minify = false): Promise<boolean> {
    try {
        const text = minify ? JSON.stringify(payload) : JSON.stringify(payload, null, 2);
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

function cyclingSectionForClipboard(c: CyclingSection): CyclingSection {
    return {
        caloriesBurned: c.caloriesBurned ?? null,
        avgSpeed: c.avgSpeed ?? null,
        maxSpeed: c.maxSpeed ?? null,
        avgHr: c.avgHr ?? null,
        maxHr: c.maxHr ?? null,
        hrZones: c.hrZones ?? null,
        movingTime: c.movingTime ?? null,
        totalTime: c.totalTime ?? null,
        distanceKm: c.distanceKm ?? null,
        elevationGain: c.elevationGain ?? null,
        caloriesPerMin: c.caloriesPerMin ?? null,
        routeDescription: c.routeDescription ?? null,
    };
}

/** Plain daily log JSON — paste-ready for /health/new/json or /edit (no settings wrapper). */
export function toDailyLogClipboardPayload(log: DailyLogDto): DailyLogDto {
    return {
        logDate: log.logDate,
        weight: log.weight ?? null,
        nutrition: {
            caloriesConsumed: log.nutrition.caloriesConsumed,
            fatGrams: log.nutrition.fatGrams,
            proteinGrams: log.nutrition.proteinGrams,
            carbsGrams: log.nutrition.carbsGrams,
            fiberGrams: log.nutrition.fiberGrams ?? null,
            dietDescription: log.nutrition.dietDescription ?? null,
            loggedFoods: log.nutrition.loggedFoods ?? null,
        },
        cycling: log.cycling ? cyclingSectionForClipboard(log.cycling) : null,
        running: log.running ? cyclingSectionForClipboard(log.running) : null,
    };
}

/** Copies a single daily log body only (same shape as the edit page JSON editor). */
export async function copyHealthLogJson(log: DailyLogDto): Promise<void> {
    const payload = toDailyLogClipboardPayload(log);
    if (await writeJsonToClipboard(payload)) {
        toast.success(tr("Copied JSON for {0}", [log.logDate]));
    } else {
        toast.error(tr("Failed to copy JSON"));
    }
}

export async function copyHealthLogsJson(
    logs: DailyLogDto[],
    from: string,
    to: string,
    settings: HealthExportSettings
): Promise<void> {
    if (logs.length === 0) {
        toast.error(tr("No logs in this date range"));
        return;
    }
    const payload = buildHealthLogsAiExport(logs, from, to, settings);
    if (await writeJsonToClipboard(payload, true)) {
        toast.success(tr("Copied {0} logs ({1} – {2})", [logs.length, from, to]));
    } else {
        toast.error(tr("Failed to copy JSON"));
    }
}

export async function copyRunningRidesJson(
    runs: DailyLogDto[],
    from: string,
    to: string,
    settings: HealthExportSettings,
    summary: CyclingAggregateStats
): Promise<void> {
    if (runs.length === 0) {
        toast.error(tr("No runs in this date range"));
        return;
    }
    const payload = buildCyclingAiExport(runs, from, to, settings, summary);
    if (await writeJsonToClipboard(payload, true)) {
        toast.success(tr("Copied {0} runs ({1} – {2})", [runs.length, from, to]));
    } else {
        toast.error(tr("Failed to copy JSON"));
    }
}

export async function copyCyclingRidesJson(
    rides: DailyLogDto[],
    from: string,
    to: string,
    settings: HealthExportSettings,
    summary: CyclingAggregateStats
): Promise<void> {
    if (rides.length === 0) {
        toast.error(tr("No rides in this date range"));
        return;
    }
    const payload = buildCyclingAiExport(rides, from, to, settings, summary);
    if (await writeJsonToClipboard(payload, true)) {
        toast.success(tr("Copied {0} rides ({1} – {2})", [rides.length, from, to]));
    } else {
        toast.error(tr("Failed to copy JSON"));
    }
}
