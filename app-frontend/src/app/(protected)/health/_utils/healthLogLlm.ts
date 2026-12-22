import { translate as tr } from '@/i18n/translate';
import { LLM_JSON_CODE_BLOCK_INSTRUCTION, parseLlmJson } from '@/lib/llmOutput';
import type {
    CyclingSection,
    DailyLogDto,
    ExerciseKind,
    ExerciseSection,
    HrZonesSection,
    NutritionSection,
    RunningSection,
} from '../_types/health-types';
import { exerciseSection } from './exerciseSection';
import { hasCyclingData } from '../cycling/_utils/cyclingHelpers';
import { hasCyclingData as hasRunningData } from '../running/_utils/cyclingHelpers';
import { normalizeRouteKey, routeColorKey } from '../cycling/_utils/routeColors';
import { todayIso } from './dateHelpers';

export function emptyNutrition(): NutritionSection {
    return {
        caloriesConsumed: 0,
        fatGrams: 0,
        proteinGrams: 0,
        carbsGrams: 0,
        fiberGrams: 0,
        dietDescription: null,
    };
}

export function safeJsonStringify(value: unknown): string {
    return JSON.stringify(value, null, 2);
}

export function uniqueExerciseRouteLabels(logs: DailyLogDto[], kind: ExerciseKind): string[] {
    const hasActivity = kind === 'running' ? hasRunningData : hasCyclingData;
    const byKey = new Map<string, { label: string; kmSum: number; kmCount: number }>();

    for (const log of logs) {
        if (!hasActivity(log)) continue;
        const section = exerciseSection(log, kind);
        const label = normalizeRouteKey(section?.routeDescription);
        if (!label) continue;
        const key = routeColorKey(label);
        if (!key) continue;

        const existing = byKey.get(key);
        const km = section?.distanceKm;
        const hasKm = typeof km === 'number' && Number.isFinite(km);
        if (existing) {
            existing.label = label;
            if (hasKm) {
                existing.kmSum += km;
                existing.kmCount += 1;
            }
        } else {
            byKey.set(key, {
                label,
                kmSum: hasKm ? km : 0,
                kmCount: hasKm ? 1 : 0,
            });
        }
    }

    return [...byKey.values()]
        .sort((a, b) => {
            const aAvg = a.kmCount > 0 ? a.kmSum / a.kmCount : Number.POSITIVE_INFINITY;
            const bAvg = b.kmCount > 0 ? b.kmSum / b.kmCount : Number.POSITIVE_INFINITY;
            return aAvg - bAvg || a.label.localeCompare(b.label, 'el');
        })
        .map((entry) => entry.label);
}

export function uniqueCyclingRouteLabels(logs: DailyLogDto[]): string[] {
    return uniqueExerciseRouteLabels(logs, 'cycling');
}

export function uniqueRunningRouteLabels(logs: DailyLogDto[]): string[] {
    return uniqueExerciseRouteLabels(logs, 'running');
}

const EXAMPLE_CYCLING: CyclingSection = {
    caloriesBurned: 709,
    avgSpeed: 18.8,
    maxSpeed: 46.3,
    avgHr: 147,
    maxHr: 170,
    hrZones: { z1: 20, z2: 35, z3: 30, z4: 12, z5: 3 },
    movingTime: '00:48:10',
    totalTime: '00:54:30',
    distanceKm: 15.12,
    elevationGain: 227,
    caloriesPerMin: 10.39,
    routeDescription: null,
};

export function buildHealthLogLlmPrompt(): string {
    const example: DailyLogDto = {
        logDate: todayIso(),
        weight: 85.5,
        nutrition: {
            caloriesConsumed: 1918,
            fatGrams: 68.5,
            proteinGrams: 94.2,
            carbsGrams: 239.1,
            fiberGrams: 34.8,
            dietDescription: tr("Breakfast, lunch, dinner..."),
        },
        cycling: EXAMPLE_CYCLING,
        running: null,
    };

    return [
        'Create a health daily log JSON request body for my health app create page.',
        '',
        'I will describe one day: meals/food, optional weight, and optional cycling ride stats.',
        'Convert that description to the exact JSON shape below.',
        '',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        '',
        'Expected JSON shape:',
        safeJsonStringify(example),
        '',
        'Rules:',
        '- Return a single object, not an array.',
        '- logDate must be YYYY-MM-DD. Use the date I mention, or today if I do not specify one.',
        '- weight is optional. Use a number in kilograms, or null.',
        '- nutrition is required.',
        '- nutrition.caloriesConsumed is an integer.',
        '- nutrition.fatGrams, nutrition.proteinGrams, nutrition.carbsGrams, and nutrition.fiberGrams are grams.',
        '- nutrition.dietDescription is a short summary of what I ate. Use the language I used.',
        '- cycling is optional. Use null when there was no ride.',
        '- running is optional. Use null when there was no run. It uses the same fields as cycling.',
        '- A day can include cycling, running, both, or neither.',
        '- When cycling is present, include caloriesBurned, avgSpeed, maxSpeed, avgHr, maxHr, hrZones, movingTime, totalTime, distanceKm, elevationGain, caloriesPerMin, and routeDescription.',
        '- cycling.hrZones values are percentages of moving time: z1, z2, z3, z4, z5. Use integers, or null for unknown zones.',
        '- cycling.movingTime and cycling.totalTime must be HH:mm:ss.',
        '- cycling.routeDescription must be null. I will pick the route in the app from known rides.',
        '- Use numbers only for numeric fields. Use null for unknown optional fields.',
        '- If exact nutrition is unavailable, estimate reasonably from the foods I describe.',
    ].join('\n');
}

export function buildRunningLlmPrompt(): string {
    return [
        'Create running workout JSON for my health app.',
        '',
        'I will describe one run: times, distance, heart rate, speeds, calories, and elevation.',
        'Convert that description to the exact JSON shape below.',
        '',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        '',
        'Expected JSON shape:',
        safeJsonStringify(EXAMPLE_CYCLING),
        '',
        'Rules:',
        '- Return a single object, not an array. You may wrap it as { "running": { ... } }.',
        '- Include caloriesBurned, avgSpeed, maxSpeed, avgHr, maxHr, hrZones, movingTime, totalTime, distanceKm, elevationGain, caloriesPerMin, and routeDescription.',
        '- hrZones values are percentages of moving time: z1, z2, z3, z4, z5. Use integers, or null for unknown zones.',
        '- movingTime and totalTime must be HH:mm:ss.',
        '- routeDescription must be null. I will pick the route in the app from known runs.',
        '- avgSpeed and maxSpeed are kilometers per hour.',
        '- Use numbers only for numeric fields. Use null for unknown optional fields.',
    ].join('\n');
}

export function buildCyclingLlmPrompt(): string {
    return [
        'Create cycling ride JSON for my health app.',
        '',
        'I will describe one bike ride: times, distance, heart rate, speeds, calories, and elevation.',
        'Convert that description to the exact JSON shape below.',
        '',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        '',
        'Expected JSON shape:',
        safeJsonStringify(EXAMPLE_CYCLING),
        '',
        'Rules:',
        '- Return a single object, not an array. You may wrap it as { "cycling": { ... } }.',
        '- Include caloriesBurned, avgSpeed, maxSpeed, avgHr, maxHr, hrZones, movingTime, totalTime, distanceKm, elevationGain, caloriesPerMin, and routeDescription.',
        '- hrZones values are percentages of moving time: z1, z2, z3, z4, z5. Use integers, or null for unknown zones.',
        '- movingTime and totalTime must be HH:mm:ss.',
        '- routeDescription must be null. I will pick the route in the app from known rides.',
        '- Use numbers only for numeric fields. Use null for unknown optional fields.',
    ].join('\n');
}

export function applySelectedRoute(log: DailyLogDto, route: string | null): DailyLogDto {
    if (route == null) {
        if (!log.cycling) return log;
        return { ...log, cycling: { ...log.cycling, routeDescription: null } };
    }

    return {
        ...log,
        cycling: {
            ...(log.cycling ?? {}),
            routeDescription: route,
        },
    };
}

export function applySelectedRouteToJsonText(text: string, route: string | null): string {
    try {
        const parsed = parseLlmJson(text);
        if (!isRecord(parsed)) return text;
        const next = applySelectedRoute(parsed as DailyLogDto, route);
        return safeJsonStringify(next);
    } catch {
        return text;
    }
}

export function applySelectedRunningRoute(log: DailyLogDto, route: string | null): DailyLogDto {
    if (route == null) {
        if (!log.running) return log;
        return { ...log, running: { ...log.running, routeDescription: null } };
    }

    return {
        ...log,
        running: {
            ...(log.running ?? {}),
            routeDescription: route,
        },
    };
}

export function applySelectedRouteToRunningJsonText(text: string, route: string | null): string {
    try {
        const running = normalizeRunningJson(parseLlmJson(text));
        const next = applySelectedRunningRoute(
            { logDate: todayIso(), nutrition: emptyNutrition(), running },
            route
        );
        return safeJsonStringify(next.running);
    } catch {
        return text;
    }
}

export function applySelectedRouteToCyclingJsonText(text: string, route: string | null): string {
    try {
        const cycling = normalizeCyclingJson(parseLlmJson(text));
        const next = applySelectedRoute(
            { logDate: todayIso(), nutrition: emptyNutrition(), cycling },
            route
        );
        return safeJsonStringify(next.cycling);
    } catch {
        return text;
    }
}

export function normalizeDailyLogJson(parsed: unknown): DailyLogDto {
    if (!isRecord(parsed)) throw new Error(tr("Daily log JSON must be an object."));

    const source = isRecord(parsed.dailyLog) ? parsed.dailyLog : parsed;
    const nutritionSource = isRecord(source.nutrition) ? source.nutrition : source;
    const cyclingSource = source.cycling;
    const runningSource = source.running;

    const logDate = stringFrom(firstDefined(source, ['logDate', 'date']) ?? todayIso(), 'logDate');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
        throw new Error(tr("logDate must be YYYY-MM-DD."));
    }

    return {
        logDate,
        weight: optionalNumber(firstDefined(source, ['weight']), 'weight'),
        nutrition: normalizeNutrition(nutritionSource),
        cycling: cyclingSource == null ? null : normalizeCycling(cyclingSource),
        running: runningSource == null ? null : normalizeRunning(runningSource),
    };
}

export function normalizeRunningJson(parsed: unknown): RunningSection {
    if (!isRecord(parsed)) throw new Error(tr("Running JSON must be an object."));
    const source = isRecord(parsed.running) ? parsed.running : parsed;
    return normalizeRunning(source);
}

export function normalizeCyclingJson(parsed: unknown): CyclingSection {
    if (!isRecord(parsed)) throw new Error(tr("Cycling JSON must be an object."));
    const source = isRecord(parsed.cycling) ? parsed.cycling : parsed;
    return normalizeCycling(source);
}

function normalizeNutrition(parsed: unknown): NutritionSection {
    if (!isRecord(parsed)) throw new Error(tr("nutrition must be an object."));

    return {
        caloriesConsumed: numberFrom(
            firstDefined(parsed, ['caloriesConsumed', 'kcal', 'calories']),
            'nutrition.caloriesConsumed'
        ),
        fatGrams: numberFrom(firstDefined(parsed, ['fatGrams', 'fat']), 'nutrition.fatGrams'),
        proteinGrams: numberFrom(firstDefined(parsed, ['proteinGrams', 'protein']), 'nutrition.proteinGrams'),
        carbsGrams: numberFrom(firstDefined(parsed, ['carbsGrams', 'carbs']), 'nutrition.carbsGrams'),
        fiberGrams: optionalNumber(firstDefined(parsed, ['fiberGrams', 'fiber']), 'nutrition.fiberGrams'),
        dietDescription: optionalString(firstDefined(parsed, ['dietDescription', 'description', 'notes'])),
        ...(Array.isArray(parsed.loggedFoods) ? { loggedFoods: parsed.loggedFoods } : {}),
    };
}

function normalizeCycling(parsed: unknown): CyclingSection {
    return normalizeExercise(parsed, 'cycling');
}

function normalizeRunning(parsed: unknown): RunningSection {
    return normalizeExercise(parsed, 'running');
}

function normalizeExercise(parsed: unknown, kind: ExerciseKind): ExerciseSection {
    if (!isRecord(parsed)) throw new Error(tr("{0} must be an object or null.", [kind]));

    const hrZonesSource = parsed.hrZones;

    return {
        caloriesBurned: optionalNumber(
            firstDefined(parsed, ['caloriesBurned', 'kcal']),
            `${kind}.caloriesBurned`
        ),
        avgSpeed: optionalNumber(parsed.avgSpeed, `${kind}.avgSpeed`),
        maxSpeed: optionalNumber(parsed.maxSpeed, `${kind}.maxSpeed`),
        avgHr: optionalNumber(parsed.avgHr, `${kind}.avgHr`),
        maxHr: optionalNumber(parsed.maxHr, `${kind}.maxHr`),
        hrZones: hrZonesSource == null ? null : normalizeHrZones(hrZonesSource, kind),
        movingTime: optionalTime(parsed.movingTime, `${kind}.movingTime`),
        totalTime: optionalTime(parsed.totalTime, `${kind}.totalTime`),
        distanceKm: optionalNumber(parsed.distanceKm, `${kind}.distanceKm`),
        elevationGain: optionalNumber(parsed.elevationGain, `${kind}.elevationGain`),
        caloriesPerMin: optionalNumber(parsed.caloriesPerMin, `${kind}.caloriesPerMin`),
        routeDescription: optionalString(parsed.routeDescription),
    };
}

function normalizeHrZones(parsed: unknown, kind: ExerciseKind = 'cycling'): HrZonesSection {
    if (!isRecord(parsed)) throw new Error(tr("{0}.hrZones must be an object or null.", [kind]));

    return {
        z1: optionalNumber(parsed.z1, 'cycling.hrZones.z1'),
        z2: optionalNumber(parsed.z2, 'cycling.hrZones.z2'),
        z3: optionalNumber(parsed.z3, 'cycling.hrZones.z3'),
        z4: optionalNumber(parsed.z4, 'cycling.hrZones.z4'),
        z5: optionalNumber(parsed.z5, 'cycling.hrZones.z5'),
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function firstDefined(record: Record<string, unknown>, keys: string[]) {
    return keys.map((key) => record[key]).find((value) => value !== undefined && value !== null);
}

function numberFrom(value: unknown, fieldName: string): number {
    const parsed = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error(tr("{0} must be a number greater than or equal to zero.", [fieldName]));
    }
    return parsed;
}

function optionalNumber(value: unknown, fieldName: string): number | null {
    if (value === undefined || value === null || value === '') return null;
    return numberFrom(value, fieldName);
}

function stringFrom(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || !value.trim()) {
        throw new Error(tr("{0} is required.", [fieldName]));
    }
    return value.trim();
}

function optionalString(value: unknown): string | null {
    if (typeof value !== 'string' || !value.trim()) return null;
    return value.trim();
}

function optionalTime(value: unknown, fieldName: string): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || !/^\d{2}:\d{2}:\d{2}$/.test(value.trim())) {
        throw new Error(tr("{0} must be HH:mm:ss.", [fieldName]));
    }
    return value.trim();
}
