const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { createTsLoader } = require('./load-typescript.cjs');

const loadTs = createTsLoader();
const utils = path.resolve(__dirname, '../src/app/(protected)/finances/transactions/_utils');
const { transactionEditHref, transactionEditReturnHref } = loadTs(path.join(utils, 'transactionEditHref.ts'));
const { readTxListFilters, writeTxListSearchParams } = loadTs(path.join(utils, 'txListSearchParams.ts'));

test('returning from an edit preserves the All date preset, search, filters and sort', () => {
    const listPath = '/finances/transactions/ongoing/all';
    const originalSearch = new URLSearchParams('dateFrom=2026-11-03&sortBy=date&sortDir=desc');
    const filters = { ...readTxListFilters(originalSearch), dateFrom: '', dateTo: '' };
    const allSearch = writeTxListSearchParams(filters, 'date', 'desc');
    assert.equal(allSearch, 'dateFrom=&sortBy=date&sortDir=desc');
    assert.deepEqual(readTxListFilters(new URLSearchParams(allSearch)), filters);

    const filtered = { ...filters, q: 'a & b', amountTo: '50' };
    const destination = `${listPath}?${writeTxListSearchParams(filtered, 'amount', 'asc')}`;
    const editHref = transactionEditHref('ongoing', { id: 'tx-id', amount: 25 }, destination);
    const editParams = new URL(editHref, 'http://localhost').searchParams;
    const returnedList = transactionEditReturnHref(editParams.get('returnTo'));
    assert.equal(returnedList, destination);
    assert.deepEqual(readTxListFilters(new URL(returnedList, 'http://localhost').searchParams), filtered);
});

test('the 30-day default still applies when a date range has not been specified', () => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    assert.equal(readTxListFilters(new URLSearchParams('sortBy=date')).dateFrom, date.toISOString().slice(0, 10));
    assert.equal(readTxListFilters(new URLSearchParams('categoryId=category')).dateFrom, '');
    assert.equal(readTxListFilters(new URLSearchParams('dateFrom=2026-11-03')).dateFrom, '2026-11-03');
});

test('edit return destinations are limited to transaction lists', () => {
    assert.equal(transactionEditReturnHref('/finances/transactions/all/all?dateFrom='), '/finances/transactions/all/all?dateFrom=');
    assert.equal(transactionEditReturnHref(null), '/');
    assert.equal(transactionEditReturnHref('//example.com/finances/transactions/ongoing/all'), '/');
    assert.equal(transactionEditReturnHref('/finances/transactions/ongoing/all/../update'), '/');
});
