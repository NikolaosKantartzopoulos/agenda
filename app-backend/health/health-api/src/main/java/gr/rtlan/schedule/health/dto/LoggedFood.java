package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record LoggedFood(
    @NotNull UUID id,
    @NotNull @Positive BigDecimal units,
    @NotNull @Valid FoodEntryDto food,
    @PositiveOrZero Integer legacyRowsBefore
) {}
