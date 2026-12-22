package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.util.UUID;

public record BudgetEntrySubcategoryFrequencyContext(
    UUID teamId,
    UUID subcategoryId,
    TransactionFrequency requested,
    UUID excludeEntryIdOrNull
) {}
