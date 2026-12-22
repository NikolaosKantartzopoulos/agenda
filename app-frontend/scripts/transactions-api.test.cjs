const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { createTsLoader } = require('./load-typescript.cjs');

const { bulkEditTransactions, listTransactions, updateTransaction } = createTsLoader()(
    path.resolve(__dirname, '../src/app/(protected)/finances/_api/transactions-api.ts'),
);

test('finance follow-up reads the selected kind through the authenticated transaction API', async (t) => {
    const rows = [{
        id: 'grocery-expense',
        categoryId: 'groceries',
        budgetEntryId: 'grocery-entry',
        type: 'EXPENSE',
        amount: 24,
        transactionDate: '2026-03-15T12:00:00Z',
    }];
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(rows));

    assert.deepEqual(await listTransactions('ongoing'), rows);
    assert.equal(fetch.mock.callCount(), 1);
    const [url, request] = fetch.mock.calls[0].arguments;
    const endpoint = new URL(url, 'http://localhost');
    assert.equal(endpoint.pathname, '/api/v1/finances/transactions/ongoing');
    assert.equal(endpoint.search, '');
    assert.equal(request.method ?? 'GET', 'GET');
    assert.equal(request.credentials, 'include');
});

test('sends an empty note to clear transaction details and preserves replacement text', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
    const transaction = {
        prototypeBudgetEntryId: 'entry-id',
        amount: 3,
        transactionDate: '2026-10-02',
    };

    await updateTransaction('ongoing', 'tx-id', { ...transaction, note: null });
    await updateTransaction('ongoing', 'tx-id', { ...transaction, note: 'Groceries' });

    assert.deepEqual(
        fetch.mock.calls.map(({ arguments: [, request] }) => JSON.parse(request.body)),
        [{ ...transaction, note: '' }, { ...transaction, note: 'Groceries' }],
    );
});

test('mass edit sends only selected changes and distinguishes clearing notes', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
    const ids = ['first', 'second'];

    await bulkEditTransactions(ids, { amount: 410 });
    await bulkEditTransactions(ids, { note: '', prototypeBudgetEntryId: 'entry' }, 'per-year');

    assert.deepEqual(
        fetch.mock.calls.map(({ arguments: [url, request] }) => ({
            path: new URL(url, 'http://localhost').pathname,
            method: request.method,
            body: JSON.parse(request.body),
        })),
        [
            { path: '/api/v1/finances/transactions/bulk-edit', method: 'POST', body: { ids, changes: { amount: 410 } } },
            {
                path: '/api/v1/finances/transactions/bulk-edit',
                method: 'POST',
                body: { ids, changes: { note: '', prototypeBudgetEntryId: 'entry' }, destinationFrequency: 'PER_YEAR' },
            },
        ],
    );
});

test('quick edits send one changed field to the existing transaction', async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
    const edits = [
        { prototypeBudgetEntryId: 'entry-id' },
        { amount: 25.75 },
        { transactionDate: '2026-12-03' },
        { note: '' },
    ];

    for (const edit of edits) await updateTransaction('one-off', 'tx-id', edit);

    assert.deepEqual(
        fetch.mock.calls.map(({ arguments: [url, request] }) => ({
            path: new URL(url, 'http://localhost').pathname,
            method: request.method,
            body: JSON.parse(request.body),
        })),
        edits.map((body) => ({
            path: '/api/v1/finances/transactions/one-off/tx-id',
            method: 'PUT',
            body,
        })),
    );
});
