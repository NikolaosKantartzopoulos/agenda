package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;
import java.util.UUID;

public interface CompareRowRaw {
    UUID getBudgetEntryId();
    UUID getSubcategoryId();
    UUID getCategoryId();
    String getUsername();
    String getSubcategoryName();
    String getCategoryName();
    BigDecimal getExpectedYearlyAccordingToBudget();
    BigDecimal getProjectedYearlyAccordingToBudget();
}
