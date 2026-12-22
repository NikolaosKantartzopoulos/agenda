import { translate as tr } from '@/i18n/translate';
export type QuickGoTarget = {
    /** Physical letter key that jumps here while the palette is open */
    key: string;
    href: string;
    label: string;
};

/**
 * One unique letter each. `h` is Home (listed first); Health uses `e` because `h` collided.
 */
export const QUICK_GO_TARGETS: QuickGoTarget[] = [
    { key: 'h', href: '/', get label() { return tr("Home"); } },
    { key: 'f', href: '/finances', get label() { return tr("Finances"); } },
    { key: 'w', href: '/finances/reports/monthly-wizard', get label() { return tr("Wizard"); } },
    { key: 'n', href: '/notes', get label() { return tr("Notes"); } },
    { key: 'c', href: '/calendar', get label() { return tr("Calendar"); } },
    { key: 'e', href: '/health', get label() { return tr("Health"); } },
    { key: 'g', href: '/targets', get label() { return tr("Goals"); } },
    { key: 'r', href: '/recipes', get label() { return tr("Recipes"); } },
    { key: 'b', href: '/health/cycling', get label() { return tr("Cycling"); } },
    { key: 't', href: '/finances/treasury/view', get label() { return tr("Treasury"); } },
    { key: 'o', href: '/finances/transactions/ongoing/all', get label() { return tr("Ongoing transactions"); } },
    { key: 'y', href: '/finances/transactions/per-year/all', get label() { return tr("Year transactions"); } },
    { key: 's', href: '/shopping', get label() { return tr("Shopping"); } },
    { key: 'u', href: '/finances/analytics/users', get label() { return tr("User analytics"); } },
    { key: 'm', href: '/health/meals', get label() { return tr("Meals"); } },
];

export const QUICK_GO_BY_KEY: Record<string, QuickGoTarget> = Object.fromEntries(
    QUICK_GO_TARGETS.map((t) => [t.key, t])
);

export const QUICK_GO_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
