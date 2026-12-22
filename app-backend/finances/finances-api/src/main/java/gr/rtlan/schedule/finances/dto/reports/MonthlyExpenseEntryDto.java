package gr.rtlan.schedule.finances.dto.reports;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;

import java.math.BigDecimal;

/**
 * A single entry in the monthly report.
 * Each row corresponds to one (year-month, category, subcategory) with an aggregated value.
 */
public record MonthlyExpenseEntryDto(
    int year,             // e.g. 2025 — distinguishes the same calendar month across years
    int monthNumber,      // 1..12
    String monthName,     // e.g. "JANUARY" (uppercase for chart)
    String category,      // e.g. "Groceries", "Utilities", "Income"
    String subcategory,   // e.g. "Supermarket", "Electricity", "Salary"
    BigDecimal value,     // always positive
    EconomicTransactionType transactionType
) { }
