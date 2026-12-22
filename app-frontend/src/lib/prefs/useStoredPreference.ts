'use client';

import * as React from 'react';
import {
    readStoredBoolean,
    readStoredEnum,
    readStoredJson,
    readStoredString,
    writeStoredBoolean,
    writeStoredEnum,
    writeStoredJson,
    writeStoredString,
} from './storage';

type SetStateAction<T> = T | ((prev: T) => T);

function resolveNext<T>(value: SetStateAction<T>, prev: T): T {
    return typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
}

function readStoredNumberSet(key: string, defaultValue: Set<number>): Set<number> {
    const stored = readStoredJson<unknown>(key);
    if (Array.isArray(stored) && stored.every((n) => typeof n === 'number')) {
        return new Set(stored);
    }
    return defaultValue;
}

export function useStoredEnumPreference<T extends string>(
    key: string,
    defaultValue: T,
    allowed: readonly T[],
): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [value, setValueState] = React.useState<T>(defaultValue);

    React.useLayoutEffect(() => {
        const stored = readStoredEnum(key, allowed);
        if (stored != null) setValueState(stored);
    }, [key, allowed]);

    const setValue = React.useCallback(
        (next: SetStateAction<T>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                writeStoredEnum(key, resolved);
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}

export function useStoredBooleanPreference(
    key: string,
    defaultValue: boolean,
): [boolean, React.Dispatch<React.SetStateAction<boolean>>] {
    const [value, setValueState] = React.useState<boolean>(defaultValue);

    React.useLayoutEffect(() => {
        const stored = readStoredBoolean(key);
        if (stored != null) setValueState(stored);
    }, [key]);

    const setValue = React.useCallback(
        (next: SetStateAction<boolean>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                writeStoredBoolean(key, resolved);
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}

export function useStoredJsonPreference<T>(
    key: string,
    defaultValue: T,
    isValid: (value: unknown) => value is T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [value, setValueState] = React.useState<T>(defaultValue);

    React.useLayoutEffect(() => {
        const stored = readStoredJson<unknown>(key);
        if (stored != null && isValid(stored)) setValueState(stored);
    }, [key, isValid]);

    const setValue = React.useCallback(
        (next: SetStateAction<T>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                writeStoredJson(key, resolved);
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}

/** For Set<number> stored as JSON number array. */
export function useStoredNumberSetPreference(
    key: string,
    defaultValue: Set<number>,
): [Set<number>, React.Dispatch<React.SetStateAction<Set<number>>>] {
    const [value, setValueState] = React.useState<Set<number>>(defaultValue);

    // Omit defaultValue from deps — callers often pass `new Set()` each render.
    React.useLayoutEffect(() => {
        setValueState(readStoredNumberSet(key, defaultValue));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const setValue = React.useCallback(
        (next: SetStateAction<Set<number>>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                writeStoredJson(key, [...resolved].sort((a, b) => a - b));
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}

/** Optional key — skips persistence when key is null (e.g. before team id loads). */
export function useStoredEnumPreferenceOptional<T extends string>(
    key: string | null,
    defaultValue: T,
    allowed: readonly T[],
): [T, React.Dispatch<React.SetStateAction<T>>] {
    const readValue = React.useCallback((): T => {
        if (!key) return defaultValue;
        const stored = readStoredEnum(key, allowed);
        return stored ?? defaultValue;
    }, [key, defaultValue, allowed]);

    const [value, setValueState] = React.useState<T>(defaultValue);

    React.useLayoutEffect(() => {
        setValueState(readValue());
    }, [readValue]);

    const setValue = React.useCallback(
        (next: SetStateAction<T>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                if (key) writeStoredEnum(key, resolved);
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}

/** String preference that allows dynamic values (e.g. participant username). */
export function useStoredStringPreference(
    key: string | null,
    defaultValue: string,
): [string, React.Dispatch<React.SetStateAction<string>>] {
    const readValue = React.useCallback((): string => {
        if (!key) return defaultValue;
        const stored = readStoredString(key);
        return stored ?? defaultValue;
    }, [key, defaultValue]);

    const [value, setValueState] = React.useState<string>(defaultValue);

    React.useLayoutEffect(() => {
        setValueState(readValue());
    }, [readValue]);

    const setValue = React.useCallback(
        (next: SetStateAction<string>) => {
            setValueState((prev) => {
                const resolved = resolveNext(next, prev);
                if (key) writeStoredString(key, resolved);
                return resolved;
            });
        },
        [key],
    );

    return [value, setValue];
}
