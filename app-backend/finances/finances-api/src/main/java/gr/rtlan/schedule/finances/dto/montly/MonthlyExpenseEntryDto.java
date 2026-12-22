package gr.rtlan.schedule.finances.dto.montly;


import java.math.BigDecimal;

public record MonthlyExpenseEntryDto(
    int monthNumber,        // 1..12
    String monthName,       // "JANUARY" etc (UPPER)
    String category,        // category.display_name
    String subcategory,     // subcategory.display_name  (this is the "source" in old app)
    BigDecimal value
) {}
