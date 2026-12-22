package gr.rtlan.schedule.finances.dto.reports;

import java.math.BigDecimal;
import java.util.List;

public record MonthlyReportDto(
    List<MonthlyExpenseEntryDto> expenses,
    BigDecimal totalBaseExpensesPerYear,
    BigDecimal averageTotalBaseExpensesPerMonth,
    BigDecimal monthlyIncomePerMonth,  // optional (nullable if no income line is needed)
    String startMonth,                 // "YYYY-MM"
    String endMonth,                   // "YYYY-MM"
    int monthsCount
) { }
