package gr.rtlan.schedule.shopping.validator;

import java.util.UUID;

public record UniqueShoppingItemDisplayNameContext(
    UUID subcategoryId,
    String displayName,
    UUID excludeItemIdOrNull
) {}
