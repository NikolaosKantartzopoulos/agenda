package gr.rtlan.schedule.shopping.validator;

import java.util.UUID;

public record UniqueShoppingCategoryDisplayNameContext(
    UUID teamId,
    String displayName,
    UUID excludeCategoryIdOrNull
) {}
