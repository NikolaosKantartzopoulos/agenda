package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record UniqueCategoryDisplayNameContext(
    UUID teamId,
    String displayName,
    UUID excludeCategoryIdOrNull
) {}
