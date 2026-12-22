package gr.rtlan.schedule.finances.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryUpdateRequest(
    @Size(min = 1, max = 128) String displayName,
    @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "hexColor must match #RRGGBB")
    String hexColor
) {}
