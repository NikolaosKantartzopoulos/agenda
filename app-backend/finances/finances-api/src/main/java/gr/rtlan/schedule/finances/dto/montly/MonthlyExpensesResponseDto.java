package gr.rtlan.schedule.finances.dto.montly;

import java.math.BigDecimal;
import java.util.List;

public record MonthlyExpensesResponseDto(
    List<MonthlyExpenseEntryDto> expenses,
    BigDecimal totalBaseExpensesPerYear,
    BigDecimal averageTotalBaseExpensesPerMonth
) {}
