package gr.rtlan.schedule.finances.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubcategoryRenameRequest(
    @NotBlank @Size(max = 128) String displayName
) {}
