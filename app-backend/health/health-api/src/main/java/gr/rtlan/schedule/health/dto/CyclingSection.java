package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;

import jakarta.validation.Valid;

public record CyclingSection(
    Integer caloriesBurned,
    BigDecimal avgSpeed,
    BigDecimal maxSpeed,
    Integer avgHr,
    Integer maxHr,
    @Valid HrZonesSection hrZones,
    @ActivityDuration String movingTime,
    @ActivityDuration String totalTime,
    BigDecimal distanceKm,
    Integer elevationGain,
    BigDecimal caloriesPerMin,
    String routeDescription
) {}
