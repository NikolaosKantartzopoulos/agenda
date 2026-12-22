package gr.rtlan.schedule.finances.dto;

import java.time.Instant;
import java.util.UUID;

public record SubcategoryDto(
    UUID id,
    UUID teamId,
    UUID categoryId,
    String displayName,
    String hexColor,          // raw stored hex color
    String ownerUsername,     // When set, color comes from the owner's primaryColorHex
    String effectiveColor,    // Resolved color (owner primary or hexColor)
    Instant createdAt,
    Instant updatedAt
) {}
