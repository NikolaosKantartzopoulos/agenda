package gr.rtlan.schedule.shopping.dto;

import java.util.UUID;

public record CategoryDto(
    UUID categoryId,
    String displayName
) {}
