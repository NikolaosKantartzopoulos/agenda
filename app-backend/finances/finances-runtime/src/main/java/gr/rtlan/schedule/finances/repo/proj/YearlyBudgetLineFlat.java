package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;
import java.util.UUID;

public interface YearlyBudgetLineFlat {
    UUID getLineId();
    UUID getBudgetEntryId();
    BigDecimal getAmountPlanned();

    UUID getSubcategoryId();
    String getSubcategoryName();

    UUID getCategoryId();
    String getCategoryName();

    // optional entry label
    String getEntryLabel();
}
