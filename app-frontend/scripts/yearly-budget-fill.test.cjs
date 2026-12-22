const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTsLoader } = require('./load-typescript.cjs');
const { buildYearlyBudgetFillPlan, applyYearlyBudgetFill, runYearlyBudgetFill } = createTsLoader()(path.resolve(__dirname, '../src/app/(protected)/finances/yearly-budget/[year]/_utils/yearly-budget-fill.ts'));

const tree = (entries) => ({ year: 2026, categories: { cat: { id: 'cat', name: 'Category', subcategories: { sub: { id: 'sub', name: 'Subcategory', entries: Object.fromEntries(entries.map(([id, amountPlanned]) => [id, { id, name: id, lineId: `line-${id}`, amountPlanned }])) } } } } });

test('matches by entry ID, copies absolute annual values including zero, and ignores entries outside the year', () => {
    const plan = buildYearlyBudgetFillPlan(tree([['john', 1], ['mary', 2], ['same', 10.13]]), {
        john: { expectedAbsoluteAnnualAmount: '0', entryDisplayName: 'John Doe' }, mary: { expectedAbsoluteAnnualAmount: '20.129' }, same: { expectedAbsoluteAnnualAmount: '10.13' }, outside: { expectedAbsoluteAnnualAmount: '300' },
    });
    assert.deepEqual(plan, { updates: [{ entryId: 'john', lineId: 'line-john', amount: 0, currentAmount: 1, categoryName: 'Category', subcategoryName: 'Subcategory', entryName: 'John Doe' }, { entryId: 'mary', lineId: 'line-mary', amount: 20.13, currentAmount: 2, categoryName: 'Category', subcategoryName: 'Subcategory', entryName: 'mary' }], matched: 3, skipped: 0 });
});

test('does not replace values with missing, empty, negative, or non-finite source amounts', () => {
    const data = tree([['missing', 5], ['empty', 6], ['negative', 7], ['invalid', 8], ['no-line', 9]]);
    data.categories.cat.subcategories.sub.entries['no-line'].lineId = '';
    const plan = buildYearlyBudgetFillPlan(data, { empty: { expectedAbsoluteAnnualAmount: '' }, negative: { expectedAbsoluteAnnualAmount: '-10' }, invalid: { expectedAbsoluteAnnualAmount: 'Infinity' }, 'no-line': { expectedAbsoluteAnnualAmount: '100' } });
    assert.deepEqual(plan, { updates: [], matched: 0, skipped: 5 });
});

test('applies successful line changes immutably and leaves failed or unrelated values intact', () => {
    const original = tree([['a', 1], ['b', 2]]);
    const updated = applyYearlyBudgetFill(original, [{ entryId: 'a', lineId: 'line-a', amount: 50 }]);
    assert.equal(original.categories.cat.subcategories.sub.entries.a.amountPlanned, 1);
    assert.equal(updated.categories.cat.subcategories.sub.entries.a.amountPlanned, 50);
    assert.equal(updated.categories.cat.subcategories.sub.entries.b.amountPlanned, 2);
    assert.equal(updated.year, 2026);
});

test('bounds concurrency, reports partial failures and progress, and retries only unfinished changes', async () => {
    const original = tree(Array.from({ length: 9 }, (_, i) => [String(i), 0]));
    const sources = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [String(i), { expectedAbsoluteAnnualAmount: '100' }]));
    const { updates } = buildYearlyBudgetFillPlan(original, sources);
    let active = 0, peak = 0;
    const progress = [];
    const result = await runYearlyBudgetFill(updates, async (update) => {
        peak = Math.max(peak, ++active);
        await new Promise((resolve) => setImmediate(resolve));
        active--;
        if (update.entryId === '3') throw new Error('Network failure');
    }, (completed) => progress.push(completed));
    assert.equal(peak, 4);
    assert.equal(result.saved.length, 8);
    assert.equal(result.failed[0].entryId, '3');
    assert.deepEqual(progress, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const remaining = buildYearlyBudgetFillPlan(applyYearlyBudgetFill(original, result.saved), sources);
    assert.deepEqual(remaining.updates, [updates[3]]);
});
