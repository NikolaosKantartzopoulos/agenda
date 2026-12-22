package gr.rtlan.schedule.health.dto;

public record UserTargetsResponse(
    Integer maintenanceCalories,
    Integer targetFiberGrams,
    boolean active,
    HrZoneBpmLimitsDto hrZoneBpm,
    DailyNutrientTargetsDto dailyNutrients
) {}
