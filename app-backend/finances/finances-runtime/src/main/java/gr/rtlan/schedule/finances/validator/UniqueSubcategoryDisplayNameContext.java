package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record UniqueSubcategoryDisplayNameContext(
    UUID categoryId,
    String displayName,
    UUID excludeSubcategoryIdOrNull
) {}
