const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTsLoader } = require('./load-typescript.cjs');

const {
    buildFoodEntryLlmPrompt,
    buildFoodEntryUpdatePrompt,
    buildNutritionUpdatePrompt,
    normalizeFoodEntriesJson,
    nutritionDetailFields,
    parseFoodEntriesJson,
    parseFoodEntryUpdate,
    previewNutritionUpdates,
} = createTsLoader()(path.resolve(__dirname, '../src/app/(protected)/health/meals/food-entries/_utils/foodEntryImport.ts'));

const entry = {
    uuid: 'first-entry',
    title: 'Yogurt',
    emoji: '🥣',
    notes: 'Per 200 g',
    body: { kcal: 200, protein: 15, carbs: 10, fat: 10, fiber: 0 },
};

test('single-entry LLM updates keep omitted values and validate the target and fields', () => {
    const saved = { ...entry, body: { ...entry.body, details: { sodiumMilligrams: 80, ironMilligrams: 1 } } };
    const update = { uuid: saved.uuid, notes: null, body: { kcal: 215, details: { ironMilligrams: null } } };
    assert.deepEqual(parseFoodEntryUpdate(JSON.stringify(update), saved), {
        title: saved.title,
        emoji: saved.emoji,
        notes: null,
        body: { ...saved.body, kcal: 215, details: { sodiumMilligrams: 80, ironMilligrams: null } },
    });
    for (const invalid of [
        { uuid: 'other-entry' },
        { uuid: saved.uuid, body: { kcal: null } },
        { uuid: saved.uuid, body: { details: { sodium: 100 } } },
        { uuid: saved.uuid, emoji: '' },
    ]) {
        assert.throws(() => parseFoodEntryUpdate(JSON.stringify(invalid), saved));
    }
    assert.ok(buildFoodEntryUpdatePrompt(saved).includes(`"uuid": "${saved.uuid}"`));
});

test('new-entry imports support expanded details and older exports', () => {
    assert.deepEqual(normalizeFoodEntriesJson([entry])[0].body, entry.body);
    const details = { sodiumMilligrams: 0, addedSugarsGrams: null, vitaminDMicrograms: 1.2 };
    const [{ body }] = normalizeFoodEntriesJson({ foodEntries: [{ ...entry, body: { ...entry.body, details } }] });
    assert.deepEqual(body.details, details);
    assert.throws(() => normalizeFoodEntriesJson({ ...entry, body: { ...entry.body, details: { ironMilligrams: -1 } } }));
    for (const { key } of nutritionDetailFields) {
        assert.ok(buildFoodEntryLlmPrompt().includes(`"${key}"`));
    }
});

test('updates match entries by ID and preview only known values for blank fields', () => {
    const saved = { ...entry, body: { ...entry.body, details: { sodiumMilligrams: 0 } } };
    const prompt = buildNutritionUpdatePrompt([saved]);
    assert.ok(prompt.includes(entry.uuid));
    assert.ok(prompt.includes(entry.notes));

    const update = { uuid: entry.uuid, details: { sodiumMilligrams: 100, calciumMilligrams: 240, addedSugarsGrams: 0, ironMilligrams: null } };
    const json = (updates) => JSON.stringify({ updates });
    assert.deepEqual(previewNutritionUpdates(json([update]), [saved]), [
        { uuid: entry.uuid, title: entry.title, details: { addedSugarsGrams: 0, calciumMilligrams: 240 } },
    ]);
    assert.throws(() => previewNutritionUpdates(json([{ ...update, uuid: 'another-entry' }]), [saved]));
    assert.throws(() => previewNutritionUpdates(json([update, update]), [saved]));
    assert.deepEqual(previewNutritionUpdates(json([{ uuid: entry.uuid, details: { ironMilligrams: null } }]), [saved]), []);
});

test('LLM food creation and nutrition updates accept a pasted JSON code block', () => {
    const fencedJson = (value) => ['```json', JSON.stringify(value), '```'].join('\n');
    const details = {
        totalSugarsGrams: 0.3,
        addedSugarsGrams: 0,
        saturatedFatGrams: 2,
        transFatGrams: 0,
        monounsaturatedFatGrams: 5,
        polyunsaturatedFatGrams: 1.5,
        sodiumMilligrams: 5,
        potassiumMilligrams: 240,
        calciumMilligrams: 12,
        magnesiumMilligrams: 35.5,
        ironMilligrams: 0.4,
        vitaminDMicrograms: 0,
    };
    const newEntry = { ...entry, body: { ...entry.body, details } };
    assert.deepEqual(parseFoodEntriesJson(fencedJson([newEntry]))[0].body.details, details);
    assert.deepEqual(previewNutritionUpdates(fencedJson({ updates: [{ uuid: entry.uuid, details }] }), [entry]), [
        { uuid: entry.uuid, title: entry.title, details },
    ]);
    assert.match(buildFoodEntryLlmPrompt(), /one fenced Markdown code block/);
    assert.match(buildNutritionUpdatePrompt([entry]), /one fenced Markdown code block/);
});
