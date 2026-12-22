package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.util.UUID;

public record TransactionBudgetEntryContext(
    UUID teamId,
    String budgetEntryId,
    TransactionFrequency frequency
) {}
