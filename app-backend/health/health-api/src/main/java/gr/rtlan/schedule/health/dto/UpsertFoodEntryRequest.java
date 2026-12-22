package gr.rtlan.schedule.health.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpsertFoodEntryRequest(
    @NotBlank @Size(max = 256) String title,
    @NotBlank @Size(max = 16) String emoji,
    @Size(max = 512) String notes,
    @NotNull @Valid FoodEntryBody body
) {}
