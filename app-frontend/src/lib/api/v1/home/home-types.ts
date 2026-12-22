import type { EventEntryDto } from '@/app/(protected)/calendar/_types/calendar-types';
import type { FinancesContextResponse } from '@/lib/api/v1/finances/finances-types';

export type TopPickItem = {
    categoryId: string;
    subcategoryId: string;
    entryId: string;
    occurrences: number;
    lastUsedDate: string | null;
};

export type HomeFinancialTransactionDto = {
    id: string;
    teamId: string;
    categoryId: string | null;
    subcategoryId: string | null;
    budgetEntryId: string | null;
    username: string | null;
    amount: number;
    type: 'INCOME' | 'EXPENSE';
    transactionDate: string;
    note: string | null;
    updatedAt: string;
};

export type HomeDashboardResponse = {
    eventsToday: EventEntryDto[];
    notifyToday: EventEntryDto[];
    topPicks: TopPickItem[];
    latestOngoingTransactions: HomeFinancialTransactionDto[];
    financesContext: FinancesContextResponse;
};
