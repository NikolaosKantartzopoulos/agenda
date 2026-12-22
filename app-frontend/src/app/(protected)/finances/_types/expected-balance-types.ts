export type ExpectedBalanceResponse = {
    year: number;
    monthsPeriod: number;
    fromDate: string;
    toDate: string;
    perYearIncome: number;
    perYearExpenses: number;
    perYearAvailableFunds: number;
    projectedNonFixedExpensesAnnualized: number;
    expectedPerYearBalanceBeforeOneOff: number;
    oneOffExpenses: number;
    expectedPerYearFinalBalance: number;
};
