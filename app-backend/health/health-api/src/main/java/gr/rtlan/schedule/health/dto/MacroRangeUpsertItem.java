package gr.rtlan.schedule.health.dto;

import jakarta.validation.constraints.NotNull;

public record MacroRangeUpsertItem(
    Long id,
    @NotNull String rangeName,
    @NotNull Integer minCalories,
    @NotNull Integer maxCalories,
    @NotNull Integer minFat,
    @NotNull Integer maxFat,
    @NotNull Integer minProtein,
    @NotNull Integer maxProtein,
    @NotNull Integer minCarbs,
    @NotNull Integer maxCarbs,
    @NotNull Integer minFiber,
    @NotNull Integer maxFiber
) {}
