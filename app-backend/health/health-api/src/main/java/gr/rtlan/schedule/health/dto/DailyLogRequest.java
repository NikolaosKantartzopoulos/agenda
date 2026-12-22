package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record DailyLogRequest(
    @NotNull LocalDate logDate,
    BigDecimal weight,
    @NotNull @Valid NutritionSection nutrition,
    @Valid CyclingSection cycling,
    @Valid RunningSection running,
    Long version
) {}
