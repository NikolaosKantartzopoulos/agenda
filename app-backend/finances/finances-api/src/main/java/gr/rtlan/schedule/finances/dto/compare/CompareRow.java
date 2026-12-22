package gr.rtlan.schedule.finances.dto.compare;

import java.util.UUID;

public record CompareRow(
    UUID budgetEntryId,
    UUID categoryId,
    UUID subcategoryId,
    String username,                   // nullable
    String categoryName,
    String subcategoryName,
    java.math.BigDecimal expectedYearlyAccordingToBudget,
    java.math.BigDecimal projectedYearlyAccordingToBudget,
    java.math.BigDecimal projectedToExpectedRatio
) {}
