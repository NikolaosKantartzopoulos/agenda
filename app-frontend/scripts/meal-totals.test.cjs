const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTsLoader } = require('./load-typescript.cjs');
const load = createTsLoader();
const {
    dailyLogFromMealJson,
    dailyLogMealRows,
    hasUntrackedFood,
    recordFood,
    copyMissingLoggedFoodDetails,
    moveMealRow,
    reorderDailyLogMeals,
    foodMicronutrientSources,
    foodNutritionFlags,
    foodNutritionPace,
    addOneFoodToLog,
    subtractEatenMealFromLog,
} = load(path.resolve(__dirname, '../src/app/(protected)/health/meals/_utils/mealTotals.ts'));
const { defaultFoodFilters, foodWarningFilters, hasFoodFilters, isFoodFilters, matchesFoodFilters } =
    load(path.resolve(__dirname, '../src/app/(protected)/health/meals/_utils/foodFilters.ts'));
const { dailyFoodContributions, dailyFoodsWithMissingNutrients, dailyNutrientAmounts, dailyNutrientColor, foodContributionSegments, mealNutritionTargets, whoDailyNutrientDefaults } =
    load(path.resolve(__dirname, '../src/app/(protected)/health/_utils/dailyNutrients.ts'));

const food = {
    uuid: '4173c750-6a02-4694-8be8-e0b890ec799c',
    emoji: '🍰',
    title: 'Γλυκό μισή μερίδα',
    body: { kcal: 300, protein: 4, carbs: 40, fat: 14, fiber: 1 },
};
const savedMeal = '🍰 Γλυκό μισή μερίδα · 300 θερμίδες ×1';
const log = {
    nutrition: {
        caloriesConsumed: 400,
        proteinGrams: 9,
        carbsGrams: 50,
        fatGrams: 16,
        fiberGrams: 3,
        dietDescription: `🍎 Μήλο ×1, ${savedMeal}`,
    },
};

const date = '2026-11-14';
const withDetails = (details) => ({ ...food, body: { ...food.body, details } });
const snapshot = (entry, id = 'first', units = 1) => ({ ...recordFood(entry, id), units });
const dayWith = (...meals) => dailyLogFromMealJson(date, Object.fromEntries(meals.map((meal) => [meal.id, meal])));
const nutrient = (day, key) => {
    const { amount, partial } = dailyNutrientAmounts(day.nutrition).find((rule) => rule.key === key);
    return { amount, partial };
};

test('saves the original nutrition and portions even if the food is edited or deleted', () => {
    const entry = withDetails({ sodiumMilligrams: 440 });
    const first = snapshot(entry, 'first', 1.5);
    const saved = dayWith(first);
    entry.body.kcal = 420;
    entry.body.details.sodiumMilligrams = 600;
    entry.title = 'Revised portion';

    const reloaded = JSON.parse(JSON.stringify(saved));
    assert.equal(reloaded.nutrition.caloriesConsumed, 450);
    assert.deepEqual(nutrient(reloaded, 'sodiumMilligrams'), { amount: 660, partial: false });
    assert.equal(dailyLogMealRows(reloaded.nutrition)[0].label, '🍰 Γλυκό μισή μερίδα ×1.5');

    const updated = addOneFoodToLog(reloaded, snapshot(entry, 'second'));
    assert.equal(updated.nutrition.loggedFoods.length, 2);
    assert.deepEqual(nutrient(updated, 'sodiumMilligrams'), { amount: 1260, partial: false });
    const remaining = subtractEatenMealFromLog(updated, 'first');
    assert.equal(remaining.nutrition.caloriesConsumed, 570);
    assert.deepEqual(nutrient(remaining, 'sodiumMilligrams'), { amount: 820, partial: false });
});

test('ranks the recorded portions by nutrient amount and compares them with the daily target', () => {
    const first = snapshot(withDetails({ sodiumMilligrams: 240 }), 'first', 0.5);
    const entry = withDetails({ sodiumMilligrams: 200 });
    const second = snapshot(entry, 'second', 1.5);
    const { nutrition } = dayWith(first, second, snapshot(withDetails({ sodiumMilligrams: 0 }), 'zero'));
    entry.body.details.sodiumMilligrams = 400;

    const { rows, partial } = dailyFoodContributions(nutrition, 'sodiumMilligrams', 2000);
    assert.deepEqual(rows.map(({ id, amount, percent }) => [id, amount, percent]), [
        ['second', 300, 15], ['first', 120, 6],
    ]);
    assert.match(rows[0].label, /Γλυκό μισή μερίδα ×1\.5$/);
    assert.equal(partial, false);
    assert.equal(dailyFoodContributions(nutrition, 'kcal', 0).rows[0].percent, null);
});

test('marks incomplete breakdowns and includes the contributions that are known', () => {
    const known = snapshot(withDetails({ sodiumMilligrams: 500 }), 'known');
    const { nutrition } = dayWith(known, snapshot(food, 'unknown'));
    const sodium = dailyFoodContributions(nutrition, 'sodiumMilligrams', 2000);
    assert.deepEqual(sodium.rows.map(({ id }) => id), ['known']);
    assert.equal(sodium.partial, true);
    assert.equal(dailyFoodContributions(nutrition, 'kcal', 2000).partial, false);

    const mixed = addOneFoodToLog(log, known);
    const calories = dailyFoodContributions(mixed.nutrition, 'kcal', 2000);
    assert.deepEqual(calories.rows.map(({ amount, percent }) => [amount, percent]), [[300, 15]]);
    assert.equal(calories.partial, true);
});

test('identifies missing nutrients per recorded portion and accepts explicit zero values', () => {
    const details = {
        sodiumMilligrams: 0,
        saturatedFatGrams: 0,
        addedSugarsGrams: 0,
        potassiumMilligrams: 0,
        magnesiumMilligrams: null,
    };
    const entry = withDetails(details);
    const incomplete = snapshot(entry, 'incomplete', 0.5);
    details.magnesiumMilligrams = 0;
    const complete = snapshot(entry, 'complete');
    const { nutrition } = dayWith(incomplete, complete);

    assert.deepEqual(dailyFoodsWithMissingNutrients(nutrition).map(({ item, missing }) => ({
        id: item.id,
        keys: missing.map(({ key }) => key),
    })), [{ id: 'incomplete', keys: ['magnesiumMilligrams'] }]);
});

test('copies only blank values to one saved portion and preserves its amount and daily totals', () => {
    const first = snapshot(withDetails({ sodiumMilligrams: 0, magnesiumMilligrams: null }), 'first', 2);
    const second = snapshot(withDetails({ sodiumMilligrams: 5 }), 'second');
    const day = dayWith(first, second);
    const action = {
        loggedFoodId: first.id,
        uuid: first.food.uuid,
        details: { sodiumMilligrams: 20, magnesiumMilligrams: 15, addedSugarsGrams: 0, potassiumMilligrams: null },
    };
    const updated = copyMissingLoggedFoodDetails(day, action);
    const updatedFoods = updated.nutrition.loggedFoods;
    assert.deepEqual(updated, { ...day, nutrition: { ...day.nutrition, loggedFoods: updatedFoods } });
    assert.equal(updatedFoods[0].units, 2);
    assert.deepEqual(updatedFoods[0].food.body.details, {
        sodiumMilligrams: 0, magnesiumMilligrams: 15, addedSugarsGrams: 0,
    });
    assert.equal(updatedFoods[1], day.nutrition.loggedFoods[1]);
    assert.equal(first.food.body.details.magnesiumMilligrams, null);
    assert.deepEqual(nutrient(updated, 'magnesiumMilligrams'), { amount: 30, partial: true });
    assert.equal(copyMissingLoggedFoodDetails(updated, action), updated);
    assert.equal(copyMissingLoggedFoodDetails(day, { ...action, uuid: 'different-entry' }), day);
});

test('uses daily percentages for descending bar segments and clips them at 150%', () => {
    const first = snapshot({ ...food, title: 'First food' }, 'first', 1);
    const second = snapshot({ ...food, title: 'Second food' }, 'second', 2);
    const third = snapshot({ ...food, title: 'Third food' }, 'third', 0.5);
    const { nutrition } = dayWith(first, second, third);

    const { rows } = dailyFoodContributions(nutrition, 'kcal', 500);
    assert.deepEqual(rows.map(({ percent }) => percent), [120, 60, 30]);
    assert.deepEqual(foodContributionSegments(rows, 150), [
        { id: 'second', title: 'Second food', visiblePercent: 120 },
        { id: 'first', title: 'First food', visiblePercent: 30 },
    ]);

    const underTarget = dailyFoodContributions(nutrition, 'kcal', 2000).rows;
    assert.deepEqual(foodContributionSegments(underTarget, 150).map(({ visiblePercent }) => visiblePercent), [30, 15, 7.5]);
});

test('appends a saved portion to a legacy day while preserving its original text and totals', () => {
    assert.equal(dailyLogMealRows(log.nutrition).length, 2);
    assert.deepEqual(nutrient(log, 'sodiumMilligrams'), { amount: null, partial: true });
    const updated = addOneFoodToLog(log, snapshot(withDetails({ sodiumMilligrams: 200 })));
    assert.equal(updated.nutrition.dietDescription, log.nutrition.dietDescription);
    assert.equal(updated.nutrition.caloriesConsumed, 700);
    assert.deepEqual(nutrient(updated, 'sodiumMilligrams'), { amount: 200, partial: true });

    const removed = subtractEatenMealFromLog(updated, 'first');
    const { loggedFoods, ...totals } = removed.nutrition;
    assert.deepEqual(loggedFoods, []);
    assert.deepEqual(totals, log.nutrition);
});

test('merges identical portions without rounding a fractional day twice', () => {
    const entry = { ...withDetails({ sodiumMilligrams: 20 }), body: { ...food.body, kcal: 1, protein: 0.13, details: { sodiumMilligrams: 20 } } };
    const first = dayWith(snapshot(entry, 'first', 0.5));
    const updated = addOneFoodToLog(first, snapshot(entry, 'second'));
    assert.equal(updated.nutrition.loggedFoods.length, 1);
    assert.equal(updated.nutrition.loggedFoods[0].units, 1.5);
    assert.equal(hasUntrackedFood(updated.nutrition), false);
    assert.deepEqual(subtractEatenMealFromLog(updated, 'first'), first);
});

test('removes just the selected text entry and keeps saved totals and mixed meal order', () => {
    const mixed = addOneFoodToLog({
        ...log,
        nutrition: { ...log.nutrition, dietDescription: 'Apple ×1\nApple ×1\nPear ×1' },
    }, { ...snapshot(food), legacyRowsBefore: 2 });
    const rows = dailyLogMealRows(mixed.nutrition);
    const removed = subtractEatenMealFromLog(mixed, rows[1].key);

    assert.deepEqual(dailyLogMealRows(removed.nutrition).map(({ label }) => label), [
        rows[0].label, rows[2].label, rows[3].label,
    ]);
    assert.deepEqual(removed.nutrition, {
        ...mixed.nutrition,
        dietDescription: 'Apple ×1\nPear ×1',
        loggedFoods: [{ ...mixed.nutrition.loggedFoods[0], legacyRowsBefore: 1 }],
    });
    assert.equal(subtractEatenMealFromLog(removed, rows[1].key), removed);
});

test('preserves the reordered draft when saving its foods to a day', () => {
    const first = snapshot(food, 'first');
    const second = snapshot({ ...food, title: 'Another food' }, 'second');
    const draft = { first, second };
    const rows = dailyLogMealRows(dayWith(first, second).nutrition);
    const reordered = moveMealRow(rows, { from: 'first', to: 'second', side: 'after' });
    const saved = dayWith(...reordered.map(({ key }) => draft[key]));

    assert.deepEqual(saved.nutrition.loggedFoods, [second, first]);
    assert.equal(moveMealRow(rows, { from: 'first', to: 'second', side: 'before' }), rows);
});

test('reorders old and recorded meals together without changing totals or portions', () => {
    const first = snapshot(food, 'first', 1.5);
    const second = snapshot({ ...food, title: 'Another food' }, 'second');
    const day = addOneFoodToLog(addOneFoodToLog(log, first), second);
    const [apple, dessert] = dailyLogMealRows(day.nutrition);
    const interleaved = reorderDailyLogMeals(day, { from: 'second', to: dessert.key, side: 'before' });
    const reordered = reorderDailyLogMeals(interleaved, { from: apple.key, to: 'first', side: 'after' });
    const reloaded = JSON.parse(JSON.stringify(reordered));

    assert.equal(interleaved.nutrition.dietDescription, day.nutrition.dietDescription);
    assert.deepEqual(dailyLogMealRows(reloaded.nutrition).map(({ key }) => key), ['second', dessert.key, 'first', apple.key]);
    const { dietDescription, loggedFoods, ...totals } = reloaded.nutrition;
    assert.equal(dietDescription, `${dessert.label}\n${apple.label}`);
    assert.deepEqual(totals, Object.fromEntries(
        Object.entries(day.nutrition).filter(([key]) => key !== 'dietDescription' && key !== 'loggedFoods'),
    ));
    assert.deepEqual(loggedFoods.map(({ id, units }) => [id, units]), [['second', 1], ['first', 1.5]]);
    assert.deepEqual(dailyLogMealRows(subtractEatenMealFromLog(reloaded, 'second').nutrition).map(({ key }) => key),
        [dessert.key, 'first', apple.key]);
    assert.equal(reorderDailyLogMeals(reloaded, { from: 'removed', to: 'first', side: 'after' }), reloaded);
});

test('compares protein or fiber target share with calorie target share per serving', () => {
    const targets = { cals: 2100, protein: 122.5, fiber: 30 };
    const serving = { ...food.body, kcal: 210, protein: 0, fiber: 0 };

    assert.equal(foodNutritionPace({ ...serving, protein: 12.25 }, targets), 'on-pace');
    assert.equal(foodNutritionPace({ ...serving, fiber: 3 }, targets), 'on-pace');
    assert.equal(foodNutritionPace({ ...serving, fiber: 1.5 }, targets), 'neutral');
    assert.equal(foodNutritionPace({ ...serving, protein: 9, fiber: 2 }, targets), 'neutral');
    assert.equal(foodNutritionPace({ ...serving, protein: 5, fiber: 1 }, targets), 'well-below');
});

test('keeps calorie colors neutral when targets or the serving data cannot be compared', () => {
    const targets = { cals: 2100, protein: 122.5, fiber: 30 };

    assert.equal(foodNutritionPace(food.body, null), 'neutral');
    assert.equal(foodNutritionPace(food.body, { ...targets, protein: 0 }), 'neutral');
    assert.equal(foodNutritionPace({ ...food.body, kcal: 0 }, targets), 'neutral');
    assert.equal(foodNutritionPace({ ...food.body, fiber: undefined }, targets), 'neutral');
});

test('flags each nutrient at 20% of its daily value and puts the strongest first', () => {
    const flags = foodNutritionFlags({
        sodiumMilligrams: 460,
        addedSugarsGrams: 12.5,
        saturatedFatGrams: 8,
    });

    assert.deepEqual(flags.map(({ key, amount, unit }) => [key, amount, unit]), [
        ['saturatedFatGrams', 8, 'g'],
        ['addedSugarsGrams', 12.5, 'g'],
        ['sodiumMilligrams', 460, 'mg'],
    ]);
    assert.equal(foodNutritionFlags({ addedSugarsGrams: 10, saturatedFatGrams: 4 }).length, 2);
});

test('leaves missing, invalid, and below-threshold details unflagged', () => {
    assert.deepEqual(foodNutritionFlags(undefined), []);
    assert.deepEqual(foodNutritionFlags({ sodiumMilligrams: 459, addedSugarsGrams: null, saturatedFatGrams: NaN }), []);
    assert.deepEqual(foodNutritionFlags({ addedSugarsGrams: 9.99, saturatedFatGrams: 3.99, totalSugarsGrams: 25 }), []);
});

test('highlights recorded micronutrients from 10% of the daily target, strongest first', () => {
    const targets = { potassiumMilligrams: 3510, calciumMilligrams: 1300, ironMilligrams: 18, vitaminDMicrograms: 20 };
    const sources = foodMicronutrientSources({
        potassiumMilligrams: 422,
        calciumMilligrams: 130,
        ironMilligrams: 1.79,
        vitaminDMicrograms: 4,
    }, targets);

    assert.deepEqual(sources.map(({ key }) => key), ['vitaminDMicrograms', 'potassiumMilligrams', 'calciumMilligrams']);
    assert.match(sources[1].label, /12%/);
    assert.deepEqual(foodMicronutrientSources({ potassiumMilligrams: 422 }, { potassiumMilligrams: 4500 }), []);
    assert.deepEqual(foodMicronutrientSources({ calciumMilligrams: null, vitaminDMicrograms: NaN }, targets), []);
    assert.deepEqual(foodMicronutrientSources({ potassiumMilligrams: 422 }, { potassiumMilligrams: 0 }), []);
    assert.deepEqual(foodMicronutrientSources(undefined, targets), []);
});

test('labels magnesium at 10% of the configured target and skips an unknown amount', () => {
    const targets = { magnesiumMilligrams: 350 };
    assert.deepEqual(foodMicronutrientSources({ magnesiumMilligrams: 34.9 }, targets), []);
    assert.deepEqual(foodMicronutrientSources({ magnesiumMilligrams: null }, targets), []);
    const [source] = foodMicronutrientSources({ magnesiumMilligrams: 35 }, targets);
    assert.equal(source.key, 'magnesiumMilligrams');
    assert.equal(source.dailyShare, 0.1);
    assert.match(source.label, /10%/);
});

test('combines inclusive nutrition limits with the selected warning filter', () => {
    const body = { ...food.body, details: { addedSugarsGrams: 12, sodiumMilligrams: 300 } };
    const filters = {
        ...defaultFoodFilters,
        minCalories: 300,
        maxCalories: 300,
        minProtein: 4,
        minFiber: 1,
        maxCarbs: 40,
        maxFat: 14,
        warnings: { ...foodWarningFilters('all'), addedSugarsGrams: 'only' },
    };

    assert.equal(matchesFoodFilters(body, filters), true);
    assert.equal(matchesFoodFilters(body, { ...filters, maxFat: 13 }), false);
    assert.equal(matchesFoodFilters(body, { ...filters, minFiber: 2 }), false);
    assert.equal(matchesFoodFilters(body, { ...filters, warnings: foodWarningFilters('only') }), true);
    assert.equal(matchesFoodFilters(body, { ...filters, warnings: foodWarningFilters('hide') }), false);
    assert.equal(matchesFoodFilters(food.body, { ...filters, warnings: foodWarningFilters('hide') }), true);

    const mixed = { ...foodWarningFilters('only'), sodiumMilligrams: 'hide' };
    assert.equal(matchesFoodFilters(body, { ...filters, warnings: mixed }), true);
    assert.equal(matchesFoodFilters({ ...body, details: { ...body.details, sodiumMilligrams: 920 } },
        { ...filters, warnings: mixed }), false);
});

test('validates stored limits and treats cleared filters as inactive', () => {
    assert.equal(isFoodFilters(JSON.parse(JSON.stringify(defaultFoodFilters))), true);
    assert.equal(isFoodFilters({ ...defaultFoodFilters, maxCalories: -1 }), false);
    assert.equal(isFoodFilters({ ...defaultFoodFilters, minFiber: '3' }), false);
    assert.equal(isFoodFilters({ ...defaultFoodFilters, warnings: { sodiumMilligrams: 'unknown' } }), false);
    assert.equal(hasFoodFilters({ ...defaultFoodFilters, maxFat: 0 }), true);
    assert.equal(hasFoodFilters(defaultFoodFilters), false);
    assert.equal(matchesFoodFilters(food.body, defaultFoodFilters), true);
});

test('uses WHO values and the maintenance calories for energy-based limits', () => {
    assert.deepEqual(whoDailyNutrientDefaults(2000), {
        sodiumMilligrams: 2000,
        saturatedFatGrams: 22.2,
        addedSugarsGrams: 50,
        fiberGrams: 25,
        potassiumMilligrams: 3510,
        magnesiumMilligrams: 350,
    });
    assert.equal(whoDailyNutrientDefaults(2500).addedSugarsGrams, 62.5);
    assert.equal(whoDailyNutrientDefaults(2000, { sex: 'female', decade: 40 }).magnesiumMilligrams, 300);
    assert.deepEqual(whoDailyNutrientDefaults(NaN), whoDailyNutrientDefaults(2500));
});

test('uses separate colors for approaching and passing upper limits and minimums', () => {
    assert.equal(dailyNutrientColor(79, 100, 'limit'), null);
    assert.equal(dailyNutrientColor(80, 100, 'limit'), 'warning');
    assert.equal(dailyNutrientColor(100, 100, 'limit'), 'warning');
    assert.equal(dailyNutrientColor(101, 100, 'limit'), 'error');
    assert.equal(dailyNutrientColor(80, 100, 'minimum'), 'info');
    assert.equal(dailyNutrientColor(100, 100, 'minimum'), 'success');
});

test('distinguishes known zero, partial data, and unavailable nutrients', () => {
    const measured = snapshot(withDetails({ magnesiumMilligrams: 40, addedSugarsGrams: 0 }), 'one', 1.5);
    const unknown = snapshot(food, 'two');
    const full = dayWith(measured);
    assert.deepEqual(nutrient(full, 'magnesiumMilligrams'), { amount: 60, partial: false });
    assert.deepEqual(nutrient(full, 'addedSugarsGrams'), { amount: 0, partial: false });
    assert.deepEqual(nutrient(full, 'sodiumMilligrams'), { amount: null, partial: true });
    assert.deepEqual(nutrient(dayWith(measured, unknown), 'magnesiumMilligrams'), { amount: 60, partial: true });

    const extraUnlistedCalories = { ...full, nutrition: { ...full.nutrition, caloriesConsumed: 600, fiberGrams: null } };
    assert.deepEqual(nutrient(extraUnlistedCalories, 'magnesiumMilligrams'), { amount: 60, partial: true });
    assert.deepEqual(nutrient(extraUnlistedCalories, 'fiberGrams'), { amount: 1.5, partial: true });
});


test('uses the same fiber target for meals, previews, and calorie pacing', () => {
    const targets = { maintenanceCalories: 2100, targetFiberGrams: 30, dailyNutrients: { fiberGrams: 38 } };
    const custom = mealNutritionTargets(2100, 30, [], targets);
    assert.deepEqual([custom.mealTargets.fiber, custom.dailyTargets.fiber, custom.calorieTargets.fiber], [38, 38, 38]);
    assert.equal(mealNutritionTargets(2100, 30, [], null).dailyTargets.fiber, 30);
});

test('renders food meters using the saved quantity and the daily meter targets', () => {
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const { FoodNutritionInlineMeter, FoodNutritionMeters } =
        load(path.resolve(__dirname, '../src/app/(protected)/health/_components/DailyNutritionMeters.tsx'));
    const entry = withDetails({ sodiumMilligrams: 1600, calciumMilligrams: 0 });
    const saved = dayWith(snapshot(entry, 'first', 2.5));
    entry.body.details.sodiumMilligrams = 100;
    const row = dailyLogMealRows(saved.nutrition)[0];
    const { meterTargets } = mealNutritionTargets(2000, 30, [], { dailyNutrients: { sodiumMilligrams: 2000 } });
    const markup = renderToStaticMarkup(React.createElement(FoodNutritionMeters, {
        body: row.food.body,
        units: row.units,
        targets: meterTargets,
    }));
    const rows = [...markup.matchAll(/<tr\b.*?<\/tr>/gs)].map(([row]) => row);

    assert.doesNotMatch(markup, /<thead\b/);
    assert.match(rows[0], />38%<\/td>/);
    assert.match(rows[1], />—<\/td>/);
    assert.match(rows[5], />0%<\/td>/);
    assert.match(rows[6], />—<\/td>/);
    assert.match(rows[9], />200%<\/td>/);

    const inlineSodium = renderToStaticMarkup(React.createElement(FoodNutritionInlineMeter, {
        body: row.food.body,
        units: row.units,
        target: meterTargets.sodiumMilligrams,
        nutrient: 'sodiumMilligrams',
    }));
    assert.match(inlineSodium, />200%<\/span>/);
});

test('renders a partial nutrient badge and leaves the missing intake unknown', () => {
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const Badges = load(path.resolve(__dirname, '../src/app/(protected)/health/meals/_components/DailyNutrientBadges.tsx')).default;
    const day = addOneFoodToLog(log, snapshot(withDetails({ sodiumMilligrams: 340 })));
    const markup = renderToStaticMarkup(React.createElement(Badges, {
        nutrition: day.nutrition,
        maintenanceCalories: 2100,
        targetFiberGrams: 30,
    }));
    assert.match(markup, /Sodium · Partial/);
    assert.match(markup, /340 \/ 2000 mg/);
    assert.match(markup, /Magnesium · Partial/);
    assert.match(markup, /— \/ 350 mg/);
    assert.match(markup, /<button\b[^>]*aria-label="Missing nutrient data"[^>]*aria-haspopup="dialog"/);
});

test('exposes a breakdown button in every daily summary heading and value cell', () => {
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const Summary = load(path.resolve(__dirname, '../src/app/(protected)/health/_components/HealthLogMetricsTable.tsx')).default;
    const day = dayWith(snapshot(food));
    const markup = renderToStaticMarkup(React.createElement(Summary, {
        log: day,
        macroRanges: [],
        maintenanceCalories: 2100,
        targetFiberGrams: 30,
        mealTargets: mealNutritionTargets(2100, 30, [], null).mealTargets,
    }));

    for (const section of ['thead', 'tbody']) {
        const tableSection = markup.match(new RegExp(`<${section}\\b.*?</${section}>`, 's'))?.[0] ?? '';
        assert.equal((tableSection.match(/<button\b[^>]*aria-haspopup="dialog"/g) ?? []).length, 8);
    }
});
