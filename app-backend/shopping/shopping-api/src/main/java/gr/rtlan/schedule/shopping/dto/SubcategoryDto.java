package gr.rtlan.schedule.shopping.dto;

import java.util.UUID;

public record SubcategoryDto(
    UUID subcategoryId,
    UUID categoryId,
    String displayName
) {}
