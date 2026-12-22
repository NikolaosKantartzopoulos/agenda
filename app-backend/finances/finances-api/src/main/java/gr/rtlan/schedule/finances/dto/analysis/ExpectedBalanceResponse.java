package gr.rtlan.schedule.finances.dto.analysis;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpectedBalanceResponse(
    int year,
    int monthsPeriod,
    LocalDate fromDate,
    LocalDate toDate,
    BigDecimal perYearIncome,
    BigDecimal perYearExpenses,
    BigDecimal perYearAvailableFunds,
    BigDecimal projectedNonFixedExpensesAnnualized,
    BigDecimal expectedPerYearBalanceBeforeOneOff,
    BigDecimal oneOffExpenses,
    BigDecimal expectedPerYearFinalBalance
) {}
