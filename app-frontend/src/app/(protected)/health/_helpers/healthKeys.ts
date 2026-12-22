import type { DateRangePresetId } from '../_utils/dateRangePresets';

export const healthKeys = {
    all: ['health'] as const,
    /** Cached fetch per preset (7d, 30d, 3m, 6m, 9m, 12m, all) — dates resolved at query time. */
    dailyLogsPreset: (teamId: string, username: string, presetId: DateRangePresetId) =>
        [...healthKeys.all, 'daily-logs', teamId, username, presetId] as const,
    dailyLogs: (teamId: string, username: string, from: string, to: string) =>
        [...healthKeys.all, 'daily-logs', teamId, username, from, to] as const,
    dailyLogsForUser: (teamId: string, username: string) =>
        [...healthKeys.all, 'daily-logs', teamId, username] as const,
    dailyLog: (teamId: string, username: string, logDate: string) =>
        [...healthKeys.all, 'daily-log', teamId, username, logDate] as const,
    macroRanges: () => [...healthKeys.all, 'macro-ranges'] as const,
    userTargets: (teamId: string, username: string) =>
        [...healthKeys.all, 'user-targets', teamId, username] as const,
    foodEntries: (teamId: string) => [...healthKeys.all, 'food-entries', teamId] as const,
    foodEntry: (teamId: string, foodEntryId: string) =>
        [...healthKeys.all, 'food-entry', teamId, foodEntryId] as const,
};
