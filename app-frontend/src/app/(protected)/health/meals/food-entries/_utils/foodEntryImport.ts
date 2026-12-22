import { translate as tr } from '@/i18n/translate';
import { LLM_JSON_CODE_BLOCK_INSTRUCTION, parseLlmJson } from '@/lib/llmOutput';

import type {
    FoodEntryDto,
    FoodEntryNutritionDetails,
    FoodEntryNutritionUpdate,
    UpsertFoodEntryRequest,
} from '../../../_types/health-types';

export const nutritionDetailFields = [
    { key: 'totalSugarsGrams', label: () => tr("Total sugars (g)") },
    { key: 'addedSugarsGrams', label: () => tr("Added sugars (g)") },
    { key: 'saturatedFatGrams', label: () => tr("Saturated fat (g)") },
    { key: 'transFatGrams', label: () => tr("Trans fat (g)") },
    { key: 'monounsaturatedFatGrams', label: () => tr("Monounsaturated fat (g)") },
    { key: 'polyunsaturatedFatGrams', label: () => tr("Polyunsaturated fat (g)") },
    { key: 'sodiumMilligrams', label: () => tr("Sodium (mg)") },
    { key: 'potassiumMilligrams', label: () => tr("Potassium (mg)") },
    { key: 'calciumMilligrams', label: () => tr("Calcium (mg)") },
    { key: 'magnesiumMilligrams', label: () => tr("Magnesium (mg)") },
    { key: 'ironMilligrams', label: () => tr("Iron (mg)") },
    { key: 'vitaminDMicrograms', label: () => tr("Vitamin D (µg)") },
] as const;

function safeJsonStringify(value: unknown): string {
    return JSON.stringify(value, null, 2);
}

function fallbackCopyToClipboard(text: string): boolean {
    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        return copied;
    } catch {
        return false;
    }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return fallbackCopyToClipboard(text);
        }
    }
    return fallbackCopyToClipboard(text);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function numberFrom(value: unknown, fieldName: string): number {
    const parsed = typeof value === 'string' && value.trim() ? Number(value) : value;
    if (typeof parsed !== 'number' || !Number.isFinite(parsed) || parsed < 0) {
        throw new Error(tr("{0} must be a number greater than or equal to zero.", [fieldName]));
    }
    return parsed;
}

function stringFrom(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || !value.trim()) {
        throw new Error(tr("{0} is required.", [fieldName]));
    }
    return value.trim();
}

function firstDefined(record: Record<string, unknown>, keys: string[]) {
    return keys.map((key) => record[key]).find((value) => value !== undefined && value !== null);
}

function normalizeFoodEntryJson(parsed: unknown): UpsertFoodEntryRequest {
    if (!isRecord(parsed)) throw new Error(tr("Food entry JSON must be an object."));

    const source = isRecord(parsed.foodEntry) ? parsed.foodEntry : parsed;
    const body = isRecord(source.body)
        ? source.body
        : isRecord(source.nutrition)
            ? source.nutrition
            : source;

    return {
        title: stringFrom(firstDefined(source, ['title', 'name', 'foodName']), 'title'),
        emoji: typeof source.emoji === 'string' && source.emoji.trim() ? source.emoji.trim() : '🍽️',
        notes: typeof source.notes === 'string' && source.notes.trim() ? source.notes.trim() : null,
        body: {
            kcal: numberFrom(firstDefined(body, ['kcal', 'cals', 'calories']), 'kcal'),
            protein: numberFrom(firstDefined(body, ['protein', 'proteinGrams']), 'protein'),
            carbs: numberFrom(firstDefined(body, ['carbs', 'carbsGrams']), 'carbs'),
            fat: numberFrom(firstDefined(body, ['fat', 'fatGrams']), 'fat'),
            fiber: numberFrom(firstDefined(body, ['fiber', 'fiberGrams']), 'fiber'),
            ...(body.details != null && { details: parseNutritionDetails(body.details) }),
        },
    };
}

export function normalizeFoodEntriesJson(parsed: unknown): UpsertFoodEntryRequest[] {
    if (Array.isArray(parsed)) {
        return parsed.map(normalizeFoodEntryJson);
    }

    if (isRecord(parsed) && Array.isArray(parsed.foodEntries)) {
        return parsed.foodEntries.map(normalizeFoodEntryJson);
    }

    return [normalizeFoodEntryJson(parsed)];
}

export function parseFoodEntriesJson(text: string): UpsertFoodEntryRequest[] {
    return normalizeFoodEntriesJson(parseLlmJson(text));
}

function foodEntryUpdateFields({ uuid, title, emoji, notes, body }: FoodEntryDto) {
    return {
        uuid,
        title,
        emoji,
        notes: notes ?? null,
        body: {
            kcal: body.kcal,
            protein: body.protein,
            carbs: body.carbs,
            fat: body.fat,
            fiber: body.fiber,
            details: Object.fromEntries(nutritionDetailFields.map(({ key }) => [key, body.details?.[key] ?? null])),
        },
    };
}

export function buildFoodEntryUpdatePrompt(entry: FoodEntryDto): string {
    return [
        'Update this existing food entry according to the changes I request.',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        'Return a single JSON object with the original uuid and only the fields to change. Keep the same field names and nesting.',
        'Keep the serving size unless I ask to change it. Use a label or reliable source for nutrition, with numbers in the units indicated by the keys (kcal for energy and grams for macros).',
        'Use null to clear notes or an optional nutrition detail. Use zero only for a known zero.',
        'Title is limited to 256 characters, emoji to 16, and notes to 512.',
        '',
        safeJsonStringify(foodEntryUpdateFields(entry)),
    ].join('\n');
}

function readUpdateFields(value: unknown, fields: object): Record<string, unknown> {
    if (!isRecord(value) || Object.keys(value).some((key) => !Object.prototype.hasOwnProperty.call(fields, key))) {
        throw new Error(tr("Use the field names and JSON structure from the directions."));
    }
    return value;
}

export function parseFoodEntryUpdate(text: string, entry: FoodEntryDto): UpsertFoodEntryRequest {
    const fields = foodEntryUpdateFields(entry);
    const update = readUpdateFields(parseLlmJson(text), fields);
    if (update.uuid !== entry.uuid) {
        throw new Error(tr("The JSON references a food entry outside this selection."));
    }
    const body = update.body === undefined ? {} : readUpdateFields(update.body, fields.body);
    const details = body.details === undefined ? {} : readUpdateFields(body.details, fields.body.details);
    const title = stringFrom(update.title === undefined ? entry.title : update.title, 'title');
    const emoji = stringFrom(update.emoji === undefined ? entry.emoji : update.emoji, 'emoji');
    const notes = update.notes === undefined ? fields.notes : update.notes;
    if (notes !== null && (typeof notes !== 'string' || notes.length > 512)) {
        throw new Error(tr("Notes must be text of up to 512 characters or null."));
    }
    if (title.length > 256 || emoji.length > 16) {
        throw new Error(tr("Use at most 256 characters for the title and 16 for the emoji."));
    }
    const { details: savedDetails, ...savedMacros } = entry.body;
    return normalizeFoodEntryJson({
        title,
        emoji,
        notes,
        body: {
            ...savedMacros,
            ...body,
            details: { ...savedDetails, ...details },
        },
    });
}

export function buildFoodEntryLlmPrompt(): string {
    const exampleDetails = {
        totalSugarsGrams: 3,
        addedSugarsGrams: 0,
        saturatedFatGrams: 2,
        transFatGrams: 0,
        monounsaturatedFatGrams: 4,
        polyunsaturatedFatGrams: 2,
        sodiumMilligrams: 120,
        potassiumMilligrams: 350,
        calciumMilligrams: 45,
        magnesiumMilligrams: 30,
        ironMilligrams: 1.2,
        vitaminDMicrograms: 0,
    } satisfies Required<FoodEntryNutritionDetails>;
    return [
        'Create reusable FoodEntry JSON objects for my health meals app.',
        '',
        'I will describe one or more foods and may include nutrition per serving/unit. Convert them to the exact JSON shape below.',
        '',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        '',
        'Expected JSON shape for one food. The numbers are illustrative only.',
        safeJsonStringify({
            title: 'Example food',
            emoji: '🍽️',
            notes: 'Per 150 g serving',
            body: {
                kcal: 170,
                protein: 6,
                carbs: 18,
                fat: 8,
                fiber: 4,
                details: exampleDetails,
            },
        }),
        '',
        'Rules:',
        '- Return a single object for one food, or an array of objects of the same shape for multiple foods.',
        '- title must be short and reusable, maximum 256 characters.',
        '- emoji must be a single relevant food emoji when possible.',
        '- Use my stated portion as the unit for every nutrient. For half an avocado, scale every value to that half. Convert any per-100 g or per-package source data to the same edible portion.',
        '- Provide numbers for body.kcal in kilocalories and for body.protein, body.carbs, body.fat, and body.fiber in grams.',
        '- Include every key shown in body.details with its exact name and units. Resolve sodiumMilligrams, saturatedFatGrams, addedSugarsGrams, potassiumMilligrams, and magnesiumMilligrams first. Health marks daily totals as partial when these values are missing from a logged portion.',
        '- Fill the other details when supported too: total sugars, trans fat, monounsaturated fat, polyunsaturated fat, calcium, iron, and vitamin D.',
        '- Use the product label or recipe first. For gaps, look up a reliable food-composition source for the same food and preparation, then scale it to the portion. For mixed foods, estimate from the ingredients and the share of the recipe eaten when those are known.',
        '- Keep added sugars separate from total sugars. Use 0 for added sugar when the food or known recipe contains no added sugar, even if it contains naturally occurring sugars.',
        '- Use 0 only for a known zero. An unlisted nutrient is unknown. Use null for an optional detail only when a reliable value or estimate is unavailable. If a required value cannot be estimated reliably, ask for the information needed before returning JSON.',
        '- Use notes (maximum 512 characters) for the portion basis and any material assumptions or estimates, including the reference used.',
    ].join('\n');
}

function parseNutritionDetails(value: unknown): FoodEntryNutritionDetails {
    if (!isRecord(value)) throw new Error(tr("Nutrition details must be a JSON object."));
    const details: FoodEntryNutritionDetails = {};
    for (const { key } of nutritionDetailFields) {
        if (value[key] !== undefined) {
            details[key] = value[key] === null ? null : numberFrom(value[key], key);
        }
    }
    return details;
}

export function buildNutritionUpdatePrompt(entries: FoodEntryDto[]): string {
    return [
        'Fill the missing nutrition details for the existing foods below.',
        'Use the same serving size as each saved entry. Use a label or reliable source for that food and serving; use null when a value or serving is unknown. Use zero only for a known zero.',
        LLM_JSON_CODE_BLOCK_INSTRUCTION,
        'Return an object with an updates array. Copy UUIDs exactly. Return only missing detail keys and omit entries with no known missing values.',
        'Use the units specified by the field names (grams, milligrams, or micrograms).',
        'Shape: {"updates":[{"uuid":"<existing uuid>","details":{"sodiumMilligrams":null}}]}',
        '',
        JSON.stringify(entries.map(({ uuid, title, notes, body }) => ({
            uuid,
            title,
            notes,
            body,
            missingDetails: nutritionDetailFields.filter(({ key }) => body.details?.[key] == null).map(({ key }) => key),
        })), null, 2),
    ].join('\n');
}

export function previewNutritionUpdates(text: string, entries: FoodEntryDto[]) {
    const parsed = parseLlmJson(text);
    if (!isRecord(parsed) || !Array.isArray(parsed.updates)) {
        throw new Error(tr("The JSON must contain an updates array."));
    }
    const byId = new Map(entries.map((entry) => [entry.uuid, entry]));
    const seen = new Set<string>();
    const updates: Array<FoodEntryNutritionUpdate & { title: string }> = [];

    for (const update of parsed.updates) {
        const uuid = isRecord(update) ? update.uuid : null;
        const entry = typeof uuid === 'string' ? byId.get(uuid) : undefined;
        if (!entry || !isRecord(update)) {
            throw new Error(tr("The JSON references a food entry outside this selection."));
        }
        if (seen.has(entry.uuid)) throw new Error(tr("A food entry appears more than once in the JSON."));
        seen.add(entry.uuid);

        const proposed = parseNutritionDetails(update.details);
        const details: FoodEntryNutritionDetails = {};
        for (const { key } of nutritionDetailFields) {
            if (entry.body.details?.[key] == null && proposed[key] != null) {
                details[key] = proposed[key];
            }
        }
        if (Object.keys(details).length > 0) {
            updates.push({ uuid: entry.uuid, title: entry.title, details });
        }
    }
    return updates;
}
