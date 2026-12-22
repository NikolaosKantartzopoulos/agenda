package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record FoodEntryBody(
    @NotNull @PositiveOrZero Integer kcal,
    @NotNull @PositiveOrZero BigDecimal protein,
    @NotNull @PositiveOrZero BigDecimal carbs,
    @NotNull @PositiveOrZero BigDecimal fat,
    @NotNull @PositiveOrZero BigDecimal fiber,
    @Valid FoodEntryNutritionDetails details
) {}
