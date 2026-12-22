package gr.rtlan.schedule.health.dto;

import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record FoodEntryDto(
    @NotNull UUID uuid,
    @NotBlank String title,
    @NotBlank String emoji,
    String notes,
    @NotNull @Valid FoodEntryBody body
) {}
