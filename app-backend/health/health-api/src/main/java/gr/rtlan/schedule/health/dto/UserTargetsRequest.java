package gr.rtlan.schedule.health.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record UserTargetsRequest(
    @NotNull Integer maintenanceCalories,
    @NotNull Integer targetFiberGrams,
    Boolean active,
    @Valid HrZoneBpmLimitsDto hrZoneBpm,
    @Valid DailyNutrientTargetsDto dailyNutrients
) {}
