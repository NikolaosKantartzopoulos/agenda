package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record BudgetEntryDeletableContext(UUID budgetEntryId, UUID teamId) {}
