package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;
import java.util.UUID;

/** Minimal payload for editing: which line, which entry, and its amount. */
public interface YearlyBudgetLineKeyAmount {
    UUID getLineId();         // yearly_budget_line_id
    UUID getBudgetEntryId();  // budget_entry_id
    BigDecimal getAmountPlanned();
}
