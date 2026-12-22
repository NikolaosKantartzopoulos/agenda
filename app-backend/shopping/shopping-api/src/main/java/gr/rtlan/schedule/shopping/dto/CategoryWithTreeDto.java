package gr.rtlan.schedule.shopping.dto;

import java.util.List;
import java.util.UUID;

public record CategoryWithTreeDto(
    UUID categoryId,
    String displayName,
    List<SubcategoryWithItemsDto> subcategories
) {}
