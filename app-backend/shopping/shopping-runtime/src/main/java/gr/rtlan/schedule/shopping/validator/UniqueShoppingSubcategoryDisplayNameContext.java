package gr.rtlan.schedule.shopping.validator;

import java.util.UUID;

public record UniqueShoppingSubcategoryDisplayNameContext(
    UUID categoryId,
    String displayName,
    UUID excludeSubcategoryIdOrNull
) {}
