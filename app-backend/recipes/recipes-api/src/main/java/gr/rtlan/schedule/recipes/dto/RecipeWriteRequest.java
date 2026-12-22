package gr.rtlan.schedule.recipes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RecipeWriteRequest(
    @NotBlank @Size(max = 255) String title,
    String ingredients,
    String method,
    @Size(max = 16) String emoji,
    Boolean favorite
) {}
