import { translate as tr } from '@/i18n/translate';
import type {
    FinancialBudgetEntryContextDto,
    FinancialSubcategoryContextDto,
    BudgetEntryFrequency,
} from '@/lib/api/v1/finances/finances-types';

export const COMMON_ENTRY_LABEL = tr("Common");

type SubcategoryOwnerRef = Pick<
    FinancialSubcategoryContextDto,
    'subcategoryTiedUsername' | 'subcategoryTiedUserDisplayName'
> | {
    ownerUsername?: string | null;
};

type TeamMemberRef = { username: string; displayName?: string | null };

/** Stable key for assignee uniqueness (Common vs team member). */
export function assigneeKey(username: string | null | undefined): string {
    const trimmed = username?.trim();
    return trimmed ? trimmed : '__COMMON__';
}

/** Budget entry ids linked to a subcategory (context API). */
export function subcategoryBudgetEntryIds(
    sub: Pick<FinancialSubcategoryContextDto, 'budgetEntryIds' | 'budgetEntryCount'>
): string[] {
    if (sub.budgetEntryIds?.length) return sub.budgetEntryIds;
    const count = sub.budgetEntryCount ?? 0;
    return count > 0 ? [] : [];
}

export function subcategoryBudgetEntryCount(
    sub: Pick<FinancialSubcategoryContextDto, 'budgetEntryIds' | 'budgetEntryCount'>
): number {
    if (typeof sub.budgetEntryCount === 'number') return sub.budgetEntryCount;
    return sub.budgetEntryIds?.length ?? 0;
}

export function subcategoryHasBudgetEntry(
    sub: Pick<FinancialSubcategoryContextDto, 'budgetEntryIds' | 'budgetEntryCount'>
): boolean {
    return subcategoryBudgetEntryCount(sub) > 0;
}

/** Resolve full entry DTOs for a subcategory from the flat entries list. */
export function entriesForSubcategory(
    subcategoryId: string,
    allEntries: FinancialBudgetEntryContextDto[]
): FinancialBudgetEntryContextDto[] {
    return allEntries.filter((e) => e.subcategoryId === subcategoryId);
}

/** Shared frequency for all entries on a subcategory (first existing entry wins). */
export function subcategorySharedFrequency(
    subcategoryId: string,
    allEntries: FinancialBudgetEntryContextDto[],
    excludeEntryId?: string | null
): BudgetEntryFrequency | null {
    const freq = entriesForSubcategory(subcategoryId, allEntries)
        .filter((e) => e.entryId !== excludeEntryId)[0]?.frequency;
    return freq ?? null;
}

export function isFrequencyLockedForSubcategory(
    subcategoryId: string,
    allEntries: FinancialBudgetEntryContextDto[],
    excludeEntryId?: string | null
): boolean {
    return subcategorySharedFrequency(subcategoryId, allEntries, excludeEntryId) != null;
}

/** Expected budget-entry username: subcategory owner, or null for Common. */
export function expectedEntryUsername(sub: SubcategoryOwnerRef): string | null {
    const tied =
        ('subcategoryTiedUsername' in sub ? sub.subcategoryTiedUsername : null)
        ?? ('ownerUsername' in sub ? sub.ownerUsername : null);
    const trimmed = tied?.trim();
    return trimmed ? trimmed : null;
}

/** Assignee is fixed when the subcategory is tied to a team member. */
export function isAssigneeLockedBySubcategory(sub: SubcategoryOwnerRef | null | undefined): boolean {
    return !!sub && expectedEntryUsername(sub) != null;
}

/** Default assignee select value: tied owner username or COMMON. */
export function defaultAssigneeForSubcategory(sub: SubcategoryOwnerRef | null | undefined): string {
    return expectedEntryUsername(sub ?? {}) ?? 'COMMON';
}

export function expectedEntryLabel(sub: FinancialSubcategoryContextDto): string {
    return sub.subcategoryTiedUserDisplayName?.trim()
        || COMMON_ENTRY_LABEL;
}

export function expectedEntryLabelFromOwner(sub: SubcategoryOwnerRef, memberNames?: Record<string, string>): string {
    const username = expectedEntryUsername(sub);
    if (!username) return COMMON_ENTRY_LABEL;
    return memberNames?.[username] ?? username;
}

/** Whether the assignee is already used on a subcategory (optionally excluding one entry). */
export function assigneeTakenOnSubcategory(
    subcategoryId: string,
    assigneeSelectValue: string,
    entries: Array<{
        entryId: string;
        subcategoryId: string;
        budgetEntryTiedUserUsername?: string | null;
    }>,
    excludeEntryId?: string | null
): boolean {
    const wanted = assigneeKey(assigneeSelectValue === 'COMMON' ? null : assigneeSelectValue);
    return entries.some(
        (e) =>
            e.entryId !== excludeEntryId
            && e.subcategoryId === subcategoryId
            && assigneeKey(e.budgetEntryTiedUserUsername) === wanted
    );
}

/** Whether another entry can be added on this subcategory (one per assignee). */
export function canAddBudgetEntry(
    sub: FinancialSubcategoryContextDto,
    entriesForSub: FinancialBudgetEntryContextDto[],
    teamMembers: TeamMemberRef[] = []
): boolean {
    const owner = expectedEntryUsername(sub);
    if (owner) {
        return entriesForSub.length === 0;
    }

    const used = new Set(entriesForSub.map((e) => assigneeKey(e.budgetEntryTiedUserUsername)));
    if (!used.has('__COMMON__')) return true;
    for (const member2 of teamMembers) {
        if (member2.username && !used.has(member2.username)) return true;
    }
    return false;
}

/** Assignee select values still available for a subcategory. */
export function availableAssigneesForSubcategory(
    sub: FinancialSubcategoryContextDto,
    entriesForSub: FinancialBudgetEntryContextDto[],
    teamMembers: TeamMemberRef[] = [],
    excludeEntryId?: string | null
): string[] {
    const owner = expectedEntryUsername(sub);
    if (owner) {
        const taken = entriesForSub.some(
            (e) => e.entryId !== excludeEntryId && assigneeKey(e.budgetEntryTiedUserUsername) === owner
        );
        return taken ? [] : [owner];
    }

    const used = new Set(
        entriesForSub
            .filter((e) => e.entryId !== excludeEntryId)
            .map((e) => assigneeKey(e.budgetEntryTiedUserUsername))
    );
    const out: string[] = [];
    if (!used.has('__COMMON__')) out.push('COMMON');
    for (const member3 of teamMembers) {
        if (member3.username && !used.has(member3.username)) out.push(member3.username);
    }
    return out;
}

/** Display name for the entry assignee (never raw username). */
export function entryAssigneeLabel(
    sub: FinancialSubcategoryContextDto,
    linkedEntry?: Pick<FinancialBudgetEntryContextDto, 'entryDisplayName' | 'budgetEntryTiedUserDisplayName'> | null
): string {
    if (linkedEntry) {
        return (
            linkedEntry.entryDisplayName?.trim()
            ?? linkedEntry.budgetEntryTiedUserDisplayName?.trim()
            ?? expectedEntryLabel(sub)
        );
    }
    return expectedEntryLabel(sub);
}

/** Username used for color lookup (linked entry owner, subcategory owner, or match by display name). */
export function entryAssigneeUsername(
    sub: FinancialSubcategoryContextDto,
    linkedEntry?: Pick<
        FinancialBudgetEntryContextDto,
        'budgetEntryTiedUserUsername' | 'entryDisplayName' | 'budgetEntryTiedUserDisplayName'
    > | null,
    teamMembers: TeamMemberRef[] = []
): string | null {
    const fromLinked = linkedEntry?.budgetEntryTiedUserUsername?.trim();
    if (fromLinked) return fromLinked;

    const fromSub = expectedEntryUsername(sub);
    if (fromSub) return fromSub;

    const label = entryAssigneeLabel(sub, linkedEntry);
    if (!label || label === COMMON_ENTRY_LABEL) return null;

    const match = teamMembers.find((m) => {
        const dn = m.displayName?.trim();
        return (
            (dn && dn.localeCompare(label, undefined, { sensitivity: 'base' }) === 0)
            || m.username.localeCompare(label, undefined, { sensitivity: 'base' }) === 0
        );
    });
    return match?.username ?? null;
}

/** @deprecated use entryAssigneeLabel */
export function budgetEntryDisplayLabel(sub: FinancialSubcategoryContextDto): string {
    return entryAssigneeLabel(sub);
}

export function entryChipLabel(
    sub: FinancialSubcategoryContextDto,
    linkedEntry?: Pick<
        FinancialBudgetEntryContextDto,
        'entryDisplayName' | 'budgetEntryTiedUserDisplayName'
    > | null
): string {
    return entryAssigneeLabel(sub, linkedEntry);
}
