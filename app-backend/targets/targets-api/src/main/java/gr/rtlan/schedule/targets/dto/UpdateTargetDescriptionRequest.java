package gr.rtlan.schedule.targets.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateTargetDescriptionRequest(
    @NotBlank String description
) {}
