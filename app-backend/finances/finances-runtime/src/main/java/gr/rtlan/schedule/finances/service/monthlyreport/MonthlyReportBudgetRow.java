package gr.rtlan.schedule.finances.service.monthlyreport;

import java.math.BigDecimal;

public record MonthlyReportBudgetRow(
    int year,
    String category,
    String subcategory,
    BigDecimal amount,
    String scheduledMonth
) {
}
