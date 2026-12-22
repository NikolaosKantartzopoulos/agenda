package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;

import jakarta.validation.constraints.NotNull;

public record NutritionSection(
    @NotNull Integer caloriesConsumed,
    @NotNull BigDecimal fatGrams,
    @NotNull BigDecimal proteinGrams,
    @NotNull BigDecimal carbsGrams,
    BigDecimal fiberGrams,
    String dietDescription,
    List<@NotNull @Valid LoggedFood> loggedFoods
) {}
