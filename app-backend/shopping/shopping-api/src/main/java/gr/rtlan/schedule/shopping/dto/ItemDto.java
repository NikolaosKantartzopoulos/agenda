package gr.rtlan.schedule.shopping.dto;

import java.util.UUID;

public record ItemDto(
    UUID itemId,
    UUID subcategoryId,
    String displayName,
    String emoji,
    boolean isSelected,
    int timesTouched
) {}
