const assert = require('node:assert/strict');
const { test } = require('node:test');
const path = require('node:path');
const { createTsLoader } = require('./load-typescript.cjs');
const loadTs = createTsLoader();
const { translate: tr } = loadTs(path.resolve(__dirname, '../src/i18n/translate.ts'));
const flow = loadTs(path.resolve(__dirname, '../src/app/(protected)/finances/analytics/yearly-comparisons/_utils/yearly-comparison-llm.ts'));
const category = { categoryId: 'food', categoryDisplayName: 'Τρόφιμα', categoryTransactionType: 'EXPENSE' };
const range = { label: 'January', dateFrom: '2026-01-01', dateTo: '2026-01-31' };
const request = { categories: [{ id: 'food' }], ranges: [range], includeIncome: false };
const policies = {
    income: { perYearPolicy: 'BUDGET_ONLY', oneOffPolicy: 'IGNORE' },
    expenses: { perYearPolicy: 'BUDGET_ONLY', oneOffPolicy: 'IGNORE' },
};
function comparison(question = '') {
    return flow.buildYearlyComparisonPackage({
        question, chartYears: [2025, 2026], selectedYears: [2025, 2026, 2027], categories: [category], policies,
        expenseRowsByYear: [2025, 2026].map(year => ({ year,
            range: { startMonth: `${year}-01`, endMonth: `${year}-12` },
            rows: [{ monthNumber: 1, monthName: 'JANUARY', category: 'Τρόφιμα', subcategory: 'Market', value: year === 2025 ? 80 : 100, transactionType: 'EXPENSE' }],
        })),
    }, new Date('2026-11-18T10:00:00Z'));
}
function buildResult(ranges = [range], rows = []) {
    return flow.buildTxExportResult({ req: request, ranges, rowsByKind: [{ kind: 'ongoing', rows }],
        categoryIds: ['food'], transactionKinds: ['ongoing'], categoryById: { food: category }, subcategoryById: {}, entryById: {} });
}
const tx = (id, date, amount, extra = {}) => ({ id, transactionDate: date, amount, categoryId: 'food', type: 'EXPENSE', ...extra });

test('accepts raw request, wrapper, JSON fences and full prose responses', () => {
    for (const text of [JSON.stringify(request), JSON.stringify({ followUpTransactionRequest: request }),
        `\`\`\`json\n${JSON.stringify(request)}\n\`\`\``,
        `\`\`\`text\nΤα έξοδα αυξήθηκαν.\n${JSON.stringify({ followUpTransactionRequest: request })}\n\`\`\``,
        `Τα έξοδα αυξήθηκαν.\n\`\`\`json\n${JSON.stringify({ followUpTransactionRequest: request })}\n\`\`\`\nΈλεγξε τις συναλλαγές.`]) {
        assert.deepEqual(flow.parseTxExportResponse(text), request);
    }
});
test('handles braces, quotes and backslashes inside JSON strings', () => {
    const req = { ...request, reason: 'Check {travel} and "food" in C:\\notes' };
    assert.deepEqual(flow.parseTxExportResponse(`Summary\n${JSON.stringify({ followUpTransactionRequest: req })}`), req);
});
test('selects the follow-up wrapper over unrelated JSON summaries', () => {
    assert.deepEqual(flow.parseTxExportResponse(`{"totals":100}\n${JSON.stringify({ followUpTransactionRequest: request })}`), request);
});
test('reports null follow-up and ambiguous or missing requests clearly', () => {
    assert.throws(() => flow.parseTxExportResponse('{"followUpTransactionRequest":null}'), { message: tr('No transaction follow-up is needed according to the AI response.') });
    assert.throws(() => flow.parseTxExportResponse(`${JSON.stringify(request)}\n${JSON.stringify(request)}`), { message: tr('Multiple transaction requests found. Paste only the request you want to use.') });
    assert.throws(() => flow.parseTxExportResponse('No JSON here'), { message: tr('No transaction request found. Paste the AI response or its follow-up JSON.') });
});
test('rejects malformed categories, arrays and booleans', () => {
    for (const value of [{ categories: 'food' }, { categoryIds: [3] }, { categories: [null] },
        { categories: [{ name: 3 }] }, { ...request, ranges: {} }, { ...request, includeIncome: 'false' }]) {
        assert.throws(() => flow.parseTxExportResponse(JSON.stringify(value)));
    }
});
test('validates leap years and month boundaries', () => {
    assert.equal(flow.resolveTxExportRanges({ startMonth: '2024-02', endMonth: '2024-02' })[0].dateTo, '2024-02-29');
    assert.equal(flow.resolveTxExportRanges({ startMonth: '2026-12', endMonth: '2026-12' })[0].dateTo, '2026-12-31');
    for (const req of [{ dateFrom: '2026-02-29', dateTo: '2026-03-01' },
        { dateFrom: '2026-02-30', dateTo: '2026-02-31' }, { startMonth: '2026-13', endMonth: '2026-13' },
        { dateFrom: '2026-2-01', dateTo: '2026-02-28' }, { dateFrom: '2026-03-01', dateTo: '2026-02-01' },
        { ranges: [null] }, {}]) assert.throws(() => flow.resolveTxExportRanges(req));
});
test('rejects unknown kinds instead of silently widening the export', () => {
    assert.throws(() => flow.resolveRequestedKinds({ transactionKinds: ['ongoing', 'invalid'] }), { message: tr('Unknown transaction kind. Use ongoing, per-year, or one-off.') });
    assert.deepEqual(flow.resolveRequestedKinds({ transactionKinds: ['ongoing', 'ongoing'] }), ['ongoing']);
    assert.deepEqual(flow.resolveRequestedKinds({}), ['ongoing', 'per-year', 'one-off']);
});
test('resolves real IDs and normalized Greek names and rejects unknown categories', () => {
    assert.deepEqual(flow.resolveRequestedCategoryIds({ categoryNames: [' ΤΡΟΦΙΜΑ '], categoryIds: ['food'] }, [category]), ['food']);
    assert.throws(() => flow.resolveRequestedCategoryIds({ categoryNames: ['missing'] }, [category]), error => error.message.startsWith(tr('Could not resolve categories: {0}', [''])));
});
test('repeated labels use each range dates for its own totals', () => {
    const result = buildResult([range, { ...range, dateFrom: '2025-01-01', dateTo: '2025-01-31' }],
        [tx('a', '2026-01-05', 100), tx('b', '2025-01-05', 80)]);
    assert.deepEqual(result.totals.byRange.map(item => item.amount), [100, 80]);
    assert.equal(result.totals.amount, 180);
});
test('overlapping ranges do not duplicate the grand total', () => {
    const result = buildResult([range, { ...range, label: 'Longer', dateTo: '2026-02-28' }], [tx('a', '2026-01-05', 100)]);
    assert.equal(result.totals.count, 1);
    assert.equal(result.totals.amount, 100);
    assert.deepEqual(result.totals.byRange.map(item => item.amount), [100, 100]);
});
test('filters income, other categories and out-of-range dates while retaining boundary dates', () => {
    const result = buildResult([range], [tx('a', '2026-01-01', 10), tx('b', '2026-01-31T23:00:00', 20),
        tx('c', '2026-02-01', 30), tx('d', '2026-01-15', 40, { type: 'INCOME' }), tx('e', '2026-01-15', 50, { categoryId: 'other' })]);
    assert.equal(result.totals.count, 2);
    assert.equal(result.totals.amount, 30);
});
test('comparison package retains categories, subcategories, totals and instructions in one JSON', () => {
    const data = JSON.parse(JSON.stringify(comparison('Explain food costs')));
    assert.equal(data.question, 'Explain food costs');
    assert.match(data.instructions, /Explain food costs/);
    assert.equal(data.expenseRowsByYear[0].rows[0].subcategory, 'Market');
    assert.equal(data.monthlyTotalsByYear[0].monthlyTotals[0], 80);
    assert.equal(data.monthlyTotalsByYear[1].monthlyTotals.length, 12);
    assert.deepEqual(data.availableCategories, [{ id: 'food', name: 'Τρόφιμα' }]);
    assert.deepEqual(data.unavailableYears, [2027]);
    assert.match(data.semantics.perYear, /not actual payments/);
    assert.equal(data.currency, 'EUR');
    assert.match(data.instructions, /completed calendar months/);
});
test('flags completed, partial and future months using Athens calendar date', () => {
    const data = comparison();
    assert.equal(data.periodsByYear[1].months[9].status, 'completed');
    assert.equal(data.periodsByYear[1].months[10].status, 'partial');
    assert.equal(data.periodsByYear[1].months[11].status, 'future');
    const { instructions, ...props } = data;
    const local = flow.buildYearlyComparisonPackage({ ...props, categories: [category], question: '' }, new Date('2026-11-30T22:30:00Z'));
    assert.equal(local.asOfDate, '2026-12-01');
    assert.equal(local.periodsByYear[1].months[11].status, 'partial');
});
test('two-stage round trip produces a standalone details package including empty-result evidence', () => {
    const first = comparison('Why did food increase?');
    const parsed = flow.parseTxExportResponse(`Analysis\n\`\`\`json\n${JSON.stringify({ followUpTransactionRequest: request })}\n\`\`\``);
    const ranges = flow.resolveTxExportRanges(parsed);
    const result = buildResult(ranges);
    const details = JSON.parse(JSON.stringify(flow.buildTransactionLlmPackage(result, first)));
    assert.equal(details.stage, 'transaction-investigation');
    assert.equal(details.comparisonContext.question, first.question);
    assert.equal(details.comparisonContext.instructions, undefined);
    assert.equal(details.totals.count, 0);
    assert.deepEqual(details.request, request);
    assert.match(details.instructions.join('\n'), /empty results/);
    assert.match(details.instructions.join('\n'), /Do not claim raw totals reconcile/);
});
