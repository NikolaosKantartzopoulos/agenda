package gr.rtlan.schedule.targets.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateTargetRequest(
    @NotBlank String description,
    @NotBlank String period, // "daily" | "weekly" | "longterm"
    String emoji             // optional, default 🏆
) {}
