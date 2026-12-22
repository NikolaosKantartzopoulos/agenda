package gr.rtlan.schedule.finances.repo.proj;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;

import java.math.BigDecimal;
import java.util.UUID;

public interface PerYearBudgetEntryRow {
    String getUsername();
    UUID getCategoryId();
    String getCategoryName();
    UUID getSubcategoryId();
    String getSubcategoryName();
    BigDecimal getAnnual();
    EconomicTransactionType getCategoryType();
}
