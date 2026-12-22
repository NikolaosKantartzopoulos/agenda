package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class ExpectedBalanceContext {

    private final int year;
    private final int monthsPeriod;
    private final LocalDate fromDate;
    private final LocalDate toDate;
    private final BigDecimal perYearIncome;
    private final BigDecimal perYearExpenses;
    private final List<BigDecimal> projectedOngoingExpenseRows;
    private final BigDecimal oneOffExpenses;
}
