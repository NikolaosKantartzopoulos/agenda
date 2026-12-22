import type { FiltersState, SortDir, SortKey } from '../_components/types';

export function readTxListFilters(params: Pick<URLSearchParams, 'get' | 'has'>): FiltersState {
    const type = params.get('type');
    const filters: FiltersState = {
        dateFrom: params.get('dateFrom') ?? '',
        dateTo: params.get('dateTo') ?? '',
        categoryId: params.get('categoryId') ?? '',
        subcategoryId: params.get('subcategoryId') ?? '',
        budgetEntryId: params.get('budgetEntryId') ?? '',
        username: params.get('username') ?? '',
        amountFrom: params.get('amountFrom') ?? '',
        amountTo: params.get('amountTo') ?? '',
        type: type === 'INCOME' || type === 'EXPENSE' ? type : '',
        q: params.get('q') ?? '',
    };

    const { dateFrom: _dateFrom, q: _query, ...otherFilters } = filters;
    if (!params.has('dateFrom') && !Object.values(otherFilters).some((value) => value.trim())) {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        filters.dateFrom = date.toISOString().slice(0, 10);
    }

    return filters;
}

export function writeTxListSearchParams(filters: FiltersState, sortBy: SortKey, sortDir: SortDir): string {
    // An empty dateFrom explicitly selects an unbounded start date.
    const params = new URLSearchParams({ dateFrom: filters.dateFrom });
    for (const [key, value] of Object.entries(filters)) {
        if (value) params.set(key, value);
    }
    if (sortBy) params.set('sortBy', sortBy);
    if (sortDir) params.set('sortDir', sortDir);
    return params.toString();
}
