package gr.rtlan.schedule.shopping.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateCategoryRequest(
    @NotNull UUID teamId,
    @NotBlank String displayName
) {}
