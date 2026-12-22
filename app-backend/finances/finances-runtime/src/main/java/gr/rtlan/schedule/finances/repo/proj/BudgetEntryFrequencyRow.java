package gr.rtlan.schedule.finances.repo.proj;

import java.util.UUID;

public interface BudgetEntryFrequencyRow {
    UUID getBudgetEntryId();
    UUID getSubcategoryId();
    String getUsername();
}
