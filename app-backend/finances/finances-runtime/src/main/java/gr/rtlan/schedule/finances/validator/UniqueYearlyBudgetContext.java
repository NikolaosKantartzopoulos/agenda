package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record UniqueYearlyBudgetContext(UUID teamId, int fiscalYear) {}
