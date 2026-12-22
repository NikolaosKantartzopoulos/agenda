package gr.rtlan.schedule.shopping.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record UpdateItemRequest(
    @NotNull UUID subcategoryId,
    @NotBlank String displayName,
    @Size(max = 16) String emoji
) {}
