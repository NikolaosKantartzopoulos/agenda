package gr.rtlan.schedule.health.dto;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record FillFoodEntryNutritionRequest(
    @NotEmpty List<@NotNull @Valid Update> updates
) {
    public record Update(
        @NotNull UUID uuid,
        @NotNull @Valid FoodEntryNutritionDetails details
    ) {}
}
