'use client';

import { translate as tr } from '@/i18n/translate';
import { intlLocale } from '@/i18n/locale';
import * as React from 'react';
import { useFinances } from './useFinances';
import type {
    EconomicTransactionType as TxType,
    FinancialBudgetEntryContextDto,
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
    FinancesContextResponse,
} from '@/lib/api/v1/finances/finances-types';

type UseFinancesUiOptions = {
    contextOverride?: FinancesContextResponse | null;
};

/**
 * Opinionated UI/format helper kit for Finances pages.
 * Sources labels & colors from the Finances /context endpoint via useFinances().
 */

type ChipColor =
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'info'
    | 'warning'
    | 'error';

const DEFAULT_COLOR = '#64748b';         // slate-500
const DEFAULT_EXPENSE_COLOR = '#ef4444'; // red-500
const DEFAULT_INCOME_COLOR  = '#10b981'; // emerald-500
const DEFAULT_COMMON_USER   = '#9e9e9e'; // grey for Common/null usernames
const COMMON_LABEL          = tr("Common");

/* Formatting helpers */

function round2(n: number) {
    return Math.round((n ?? 0) * 100) / 100;
}

function formatMoney(n: number, currency = 'EUR') {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency,
            maximumFractionDigits: 2,
        }).format(n ?? 0);
    } catch {
        return `${(n ?? 0).toFixed(2)}`;
    }
}

function hashStringToColor(s: string, fallback = DEFAULT_COLOR) {
    if (!s) return fallback;
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    const hue = Math.abs(h) % 360;
    return `hsl(${hue} 65% 45%)`;
}

function txToSign(tx: TxType | undefined | null) {
    return tx === 'INCOME' ? 1 : -1;
}

function txChip(tx: TxType | undefined | null): ChipColor {
    return tx === 'INCOME' ? 'success' : 'default';
}

function numberChip(n: number): ChipColor {
    if (n > 0) return 'success';
    if (n < 0) return 'error';
    return 'default';
}

/** common alphabetical comparator with locale */
function cmp(a: string, b: string) {
    return a.localeCompare(b, undefined, { sensitivity: 'base' });
}

/* Hook */

export function useFinancesUi(options?: UseFinancesUiOptions) {
    const {
        categories,
        subcategories,
        entries,
        categoryById,
        subcategoryById,
        entryById,
    } = useFinances({ contextOverride: options?.contextOverride });

    /* Derived maps for users */

    const userMetaByUsername = React.useMemo(() => {
        const out: Record<
            string,
            { displayName?: string | null; color?: string | null }
        > = {};

        // From subcategories (if tied user exists)
        for (const s of subcategories ?? []) {
            const sc = s as FinancialSubcategoryContextDto;
            const u = sc.subcategoryTiedUsername;
            if (!u) continue;
            const existing = out[u] || {};
            out[u] = {
                displayName: sc.subcategoryTiedUserDisplayName ?? existing.displayName ?? null,
                color: sc.subcategoryTiedUserHexColor ?? existing.color ?? null,
            };
        }

        // From entries (tied user on entry)
        for (const e of entries ?? []) {
            const be = e as FinancialBudgetEntryContextDto;
            const u = be.budgetEntryTiedUserUsername;
            if (!u) continue;
            const existing = out[u] || {};
            out[u] = {
                displayName: be.budgetEntryTiedUserDisplayName ?? existing.displayName ?? null,
                color: be.budgetEntryTiedUserHexColor ?? existing.color ?? null,
            };
        }

        return out;
    }, [subcategories, entries]);

    /* Color helpers */

    /**
     * Category chip color: prefer effective color, fallback to explicit hex, then a tx-based default.
     */
    const colorForCategory = React.useCallback((categoryId?: string | null) => {
        if (!categoryId) return DEFAULT_COLOR;
        const c = categoryById[categoryId] as FinancialCategoryContextDto | undefined;
        if (!c) return DEFAULT_COLOR;
        const hex =
            c.effectiveHexColor ??
            c.categoryHexColor ??
            (c.categoryTransactionType === 'INCOME' ? DEFAULT_INCOME_COLOR : DEFAULT_EXPENSE_COLOR);
        return hex || DEFAULT_COLOR;
    }, [categoryById]);

    /**
     * Subcategory chip color: prefer effective color, fallback to explicit hex, else category color.
     */
    const colorForSubcategory = React.useCallback((subcategoryId?: string | null) => {
        if (!subcategoryId) return DEFAULT_COLOR;
        const s = subcategoryById[subcategoryId] as FinancialSubcategoryContextDto | undefined;
        if (!s) return DEFAULT_COLOR;
        const hex =
            s.subcategoryEffectiveHexColor ??
            s.subcategoryHexColor ??
            s.categoryEffectiveHexColor ??
            colorForCategory(s.categoryId);
        return hex || DEFAULT_COLOR;
    }, [subcategoryById, colorForCategory]);

    /**
     * Entry chip color by entryId: uses BE effective color, else subcat/category fallback.
     */
    const colorForEntryId = React.useCallback((entryId?: string | null) => {
        if (!entryId) return DEFAULT_COLOR;
        const e = entryById[entryId] as FinancialBudgetEntryContextDto | undefined;
        if (!e) return DEFAULT_COLOR;
        const hex =
            e.budgetEntryEffectiveHexColor ??
            e.subcategoryEffectiveHexColor ??
            e.categoryEffectiveHexColor ??
            colorForSubcategory(e.subcategoryId);
        return hex || DEFAULT_COLOR;
    }, [entryById, colorForSubcategory]);

    /**
     * Generic user color by username (used by TxForm when only username is known).
     * Falls back to hashed color for stability, or a neutral for Common/null.
     */
    const colorForUser = React.useCallback((username?: string | null) => {
        if (!username) return DEFAULT_COMMON_USER;
        const meta = userMetaByUsername[username];
        const hex = meta?.color;
        return hex ?? hashStringToColor(username, DEFAULT_COLOR);
    }, [userMetaByUsername]);

    /**
     * When a folder/series title equals a tied user's username or display name (case-insensitive),
     * returns that user's color for a filled chip (use white text on top).
     */
    const userStyleForMatchingLabel = React.useCallback(
        (label: string) => {
            const t = label.trim();
            if (!t) return null;
            for (const [username, meta] of Object.entries(userMetaByUsername)) {
                if (!username) continue;
                if (cmp(t, username) === 0) {
                    return { backgroundColor: colorForUser(username) };
                }
                const dn = meta.displayName?.trim();
                if (dn && cmp(t, dn) === 0) {
                    return { backgroundColor: colorForUser(username) };
                }
            }
            return null;
        },
        [userMetaByUsername, colorForUser]
    );

    /* Label helpers */

    /**
     * Label for entry/person. Supports:
     * - { entryId } → uses entryDisplayName from context (most accurate)
     * - { username } → uses mapped user display name, else username, else "Common"
     */
    const labelForEntry = React.useCallback((
        input:
            | { entryId: string; username?: never }
            | { username: string | null; entryId?: never }
    ): string => {
        if ('entryId' in input && input.entryId) {
            const e = entryById[input.entryId];
            if (e?.entryDisplayName) return e.entryDisplayName;
            // fallback to tied user path if display name is missing
            const u = e?.budgetEntryTiedUserUsername ?? null;
            if (u) {
                const meta = userMetaByUsername[u];
                return meta?.displayName || u;
            }
            return COMMON_LABEL;
        }
        // username path
        const u = input.username ?? null;
        if (!u) return COMMON_LABEL;
        const meta = userMetaByUsername[u];
        return meta?.displayName || u;
    }, [entryById, userMetaByUsername]);

    /* Tx helpers */

    const chipForTx = React.useCallback((tx?: TxType | null) => txChip(tx), []);
    const chipForNumber = React.useCallback((n: number) => numberChip(n), []);
    const money = React.useMemo(() => ({ format: formatMoney, round2 }), []);
    const sum = React.useCallback((arr: number[]) => arr.reduce((s, n) => s + (Number(n) || 0), 0), []);

    /* Exposed API */

    return {
        // formatting
        money, // money.format(n, 'EUR') / money.round2(n)

        // math
        sum,

        // chips
        chipForTx,
        chipForNumber,

        // colors
        colorForCategory,
        colorForSubcategory,
        colorForEntryId,
        colorForUser,
        userStyleForMatchingLabel,

        // labels
        labelForEntry,

        // context lookups (e.g. tx create with pre-filled URL params)
        categoryById,
        subcategoryById,
        entryById,
        hasContext: Boolean(categories.length),

        // misc helpers if needed elsewhere
        txToSign,
        cmp,
    };
}

export default useFinancesUi;
