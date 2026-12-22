package gr.rtlan.schedule.shopping.dto;

import java.util.List;
import java.util.UUID;

public record SubcategoryWithItemsDto(
    UUID subcategoryId,
    String displayName,
    List<ItemBriefDto> items
) {}
