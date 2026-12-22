package gr.rtlan.schedule.shopping.dto;

import jakarta.validation.constraints.NotBlank;

public record RenameRequest(
    @NotBlank String displayName
) {}
