export type MonthlyReportPolicy = 'BUDGET_ONLY' | 'EVENLY_DISTRIBUTE_12M' | 'OCCURRENCE_MONTH' | 'IGNORE';

export type MonthlyReportRow = {
    year?: number;
    monthNumber: number;
    monthName: string;
    category: string;
    subcategory: string;
    value: number;
    transactionType?: 'INCOME' | 'EXPENSE' | null;
};

export type MonthlyReportDto = {
    expenses: MonthlyReportRow[];
    totalBaseExpensesPerYear?: number | null;
    averageTotalBaseExpensesPerMonth?: number | null;
    monthlyIncomePerMonth?: number | null;
    startMonth: string;
    endMonth: string;
    monthsCount: number;
};

export type MonthlyReportBuildRequest = {
    range: { startMonth: string; endMonth: string };
    income: { perYearPolicy: MonthlyReportPolicy; oneOffPolicy: MonthlyReportPolicy };
    expenses: { perYearPolicy: MonthlyReportPolicy; oneOffPolicy: MonthlyReportPolicy };
};
