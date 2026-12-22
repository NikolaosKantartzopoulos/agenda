package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

/**
 * Input for {@link UniqueBudgetEntryAssigneeValidator}: at most one budget entry per assignee
 * (Common or team member) within a subcategory.
 */
public record UniqueBudgetEntryAssigneeContext(
    UUID teamId,
    UUID subcategoryId,
    String usernameOrNull,
    UUID excludeEntryIdOrNull
) {}
