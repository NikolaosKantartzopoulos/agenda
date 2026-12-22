'use client';

import * as React from 'react';

import {
    dateRangeForPreset,
    type DateRangePresetId,
} from '../_utils/dateRangePresets';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { readStoredJson, writeStoredJson } from '@/lib/prefs/storage';

type PresetSelection = { mode: 'preset'; presetId: DateRangePresetId };
type CustomSelection = { mode: 'custom'; from: string; to: string };
type DateRangeSelection = PresetSelection | CustomSelection;

const PRESET_IDS = ['7d', '30d', '3m', '6m', '9m', '12m', 'all'] as const;

function isDateRangeSelection(value: unknown): value is DateRangeSelection {
    if (!value || typeof value !== 'object') return false;
    const v = value as DateRangeSelection;
    if (v.mode === 'preset') {
        return typeof v.presetId === 'string' && (PRESET_IDS as readonly string[]).includes(v.presetId);
    }
    if (v.mode === 'custom') {
        return typeof v.from === 'string' && typeof v.to === 'string';
    }
    return false;
}

function readStoredSelection(): DateRangeSelection {
    const stored = readStoredJson<unknown>(PREF_KEYS.healthDateRange);
    if (stored != null && isDateRangeSelection(stored)) return stored;
    return { mode: 'preset', presetId: '30d' };
}

function persistSelection(selection: DateRangeSelection): void {
    writeStoredJson(PREF_KEYS.healthDateRange, selection);
}

type HealthDateRangeContextValue = {
    from: string;
    to: string;
    /** Set when a preset button is active; null for manual custom ranges. */
    activePresetId: DateRangePresetId | null;
    applyPreset: (presetId: DateRangePresetId) => void;
    setFrom: (from: string) => void;
    setTo: (to: string) => void;
};

const HealthDateRangeContext = React.createContext<HealthDateRangeContextValue | null>(null);

function resolveSelection(selection: DateRangeSelection): {
    from: string;
    to: string;
    activePresetId: DateRangePresetId | null;
} {
    if (selection.mode === 'preset') {
        const { from, to } = dateRangeForPreset(selection.presetId);
        return { from, to, activePresetId: selection.presetId };
    }
    return { from: selection.from, to: selection.to, activePresetId: null };
}

export function HealthDateRangeProvider({ children }: { children: React.ReactNode }) {
    const [selection, setSelectionState] = React.useState<DateRangeSelection>(() => readStoredSelection());

    const setSelection = React.useCallback((next: DateRangeSelection) => {
        setSelectionState(next);
        persistSelection(next);
    }, []);

    const resolved = React.useMemo(() => resolveSelection(selection), [selection]);

    const applyPreset = React.useCallback((presetId: DateRangePresetId) => {
        setSelection({ mode: 'preset', presetId });
    }, [setSelection]);

    const setFrom = React.useCallback((from: string) => {
        setSelectionState((prev) => {
            const next: DateRangeSelection =
                prev.mode === 'custom'
                    ? { ...prev, from }
                    : { mode: 'custom', from, to: dateRangeForPreset(prev.presetId).to };
            persistSelection(next);
            return next;
        });
    }, []);

    const setTo = React.useCallback((to: string) => {
        setSelectionState((prev) => {
            const next: DateRangeSelection =
                prev.mode === 'custom'
                    ? { ...prev, to }
                    : { mode: 'custom', from: dateRangeForPreset(prev.presetId).from, to };
            persistSelection(next);
            return next;
        });
    }, []);

    const value = React.useMemo<HealthDateRangeContextValue>(
        () => ({
            ...resolved,
            applyPreset,
            setFrom,
            setTo,
        }),
        [resolved, applyPreset, setFrom, setTo]
    );

    return (
        <HealthDateRangeContext.Provider value={value}>{children}</HealthDateRangeContext.Provider>
    );
}

export function useHealthDateRange(): HealthDateRangeContextValue {
    const ctx = React.useContext(HealthDateRangeContext);
    if (!ctx) {
        throw new Error('useHealthDateRange must be used within HealthDateRangeProvider');
    }
    return ctx;
}
