package gr.rtlan.schedule.shopping.dto;

import java.util.UUID;

public record ItemBriefDto(
    UUID itemId,
    String displayName,
    String emoji,
    boolean isSelected,
    int timesTouched
) {}
