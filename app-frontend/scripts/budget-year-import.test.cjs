const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTsLoader } = require('./load-typescript.cjs');
const { buildBudgetYearChanges, applyBudgetYearChanges } = createTsLoader()(path.resolve(__dirname, '../src/app/(protected)/finances/budget-entries/_utils/budget-year-import.ts'));
const tree = (rows) => ({ year: 2026, categories: { cat: { name: 'Old category', subcategories: { sub: { name: 'Old subcategory', entries: Object.fromEntries(rows.map(([id, amountPlanned]) => [id, { id, name: id, amountPlanned }])) } } } } });
const entry = (id, amount, name = id) => ({ entryId: id, categoryDisplayName: 'Category', subcategoryDisplayName: 'Shared subcategory', entryDisplayName: name, currencyCode: 'EUR', expectedAbsoluteAnnualAmount: amount });

test('compares yearly amounts to current annual amounts by exact entry ID and omits unchanged entries', () => {
    const plan = buildBudgetYearChanges(tree([['john', 125.129], ['mary', 0], ['same', 10.13]]), [entry('john', '100', 'John'), entry('mary', '20', 'Mary'), entry('same', '10.130'), entry('outside', '999')]);
    assert.deepEqual(plan, { changes: [
        { entryId: 'john', categoryName: 'Category', subcategoryName: 'Shared subcategory', entryName: 'John', currencyCode: 'EUR', currentAmount: 100, newAmount: 125.13 },
        { entryId: 'mary', categoryName: 'Category', subcategoryName: 'Shared subcategory', entryName: 'Mary', currencyCode: 'EUR', currentAmount: 20, newAmount: 0 },
    ], skipped: 0 });
});

test('skips missing entries and invalid yearly or current values without guessing replacements', () => {
    const plan = buildBudgetYearChanges(tree([['missing', 10], ['negative', -1], ['empty', ''], ['bad-current', 10], ['null', null]]), [entry('negative', '50'), entry('empty', '50'), entry('bad-current', 'bad'), entry('null', '50')]);
    assert.deepEqual(plan, { changes: [], skipped: 5 });
});

test('writes only selected entries and sends only the amount field, preserving other entry settings', async () => {
    const { changes } = buildBudgetYearChanges(tree([['john', 150], ['mary', 200]]), [entry('john', '100'), entry('mary', '100')]);
    const calls = [], progress = [];
    const result = await applyBudgetYearChanges(changes, new Set(['mary', 'unknown']), async (...args) => calls.push(args), (count) => progress.push(count));
    assert.deepEqual(calls, [['mary', { expectedAnnualAmount: 200 }]]);
    assert.deepEqual(result, { saved: ['mary'], failed: [] });
    assert.deepEqual(progress, [1]);
    const none = await applyBudgetYearChanges(changes, new Set(), async () => assert.fail('Unselected entries must not be updated'), () => {});
    assert.deepEqual(none, { saved: [], failed: [] });
});

test('bounds concurrency and reports failed selected entries separately for retry', async () => {
    const changes = Array.from({ length: 9 }, (_, i) => ({ entryId: String(i), newAmount: 100 }));
    let active = 0, peak = 0;
    const result = await applyBudgetYearChanges(changes, new Set(changes.map((change) => change.entryId)), async (id) => {
        peak = Math.max(peak, ++active);
        await new Promise((resolve) => setImmediate(resolve));
        active--;
        if (id === '3') throw new Error('Network failure');
    }, () => {});
    assert.equal(peak, 4);
    assert.equal(result.saved.length, 8);
    assert.deepEqual(result.failed, ['3']);
});
