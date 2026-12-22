export const HEALTH_PAGE_SIZE = 30;

export const HEALTH_DEFAULT_RANGE_DAYS = 30;

export function healthListTableColSpan(): number {
    const base = 10; // date, weight, consumed, burned, net, balance, fat–fiber
    return base + 1; // actions
}
