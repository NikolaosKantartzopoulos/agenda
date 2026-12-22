package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.domain.FinancialSubcategory;

public record BudgetEntryAssigneeContext(
    FinancialSubcategory sub,
    String requestedUsernameOrNull
) {}
