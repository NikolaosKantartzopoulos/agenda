export type YearlyBudgetHeaderResponse = {
    id: string;
    teamId: string;
    fiscalYear: number;
};

export type YearBudgetView = {
    year: number;
    yearlyBudgetId?: string;
    categories: Record<
        string,
        {
            id: string;
            name: string;
            total?: number;
            subcategories: Record<
                string,
                {
                    id: string;
                    name: string;
                    total?: number;
                    entries: Record<
                        string,
                        {
                            id: string;
                            lineId: string;
                            name: string;
                            amountPlanned: number;
                        }
                    >;
                }
            >;
        }
    >;
};

export type YearlyBudgetLineSummary = {
    lineId: string;
    budgetEntryId: string;
    amountPlanned: number;
};

export type CreateYearlyBudgetRequest = {
    year: number;
    entries: {
        prototypeBudgetEntryId: string;
        amount: number;
    }[];
};

export type AddYearlyBudgetLinesRequest = {
    budgetEntryIds: string[];
    amountOverrides?: Record<string, number>;
};
