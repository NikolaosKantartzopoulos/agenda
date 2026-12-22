package gr.rtlan.schedule.health.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record HrZoneBpmLimitsDto(
    @NotNull @Positive Integer z1MaxBpm,
    @NotNull @Positive Integer z2MaxBpm,
    @NotNull @Positive Integer z3MaxBpm,
    @NotNull @Positive Integer z4MaxBpm,
    @NotNull @Positive Integer z5MaxBpm
) {}
