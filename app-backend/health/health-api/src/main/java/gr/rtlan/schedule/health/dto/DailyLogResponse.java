package gr.rtlan.schedule.health.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyLogResponse(
    LocalDate logDate,
    BigDecimal weight,
    NutritionSection nutrition,
    CyclingSection cycling,
    RunningSection running,
    Long version
) {}
