package gr.rtlan.schedule.recipes.dto;

import java.time.Instant;
import java.util.UUID;

public record RecipeDto(
    UUID id,
    UUID teamId,
    String title,
    String ingredients,
    String method,
    String emoji,
    boolean favorite,
    Instant createdAt,
    Instant updatedAt
) {
}
