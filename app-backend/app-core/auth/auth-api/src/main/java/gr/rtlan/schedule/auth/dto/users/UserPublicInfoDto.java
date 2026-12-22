package gr.rtlan.schedule.auth.dto.users;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserPublicInfoDto(
    @Size(max = 64)
    String displayName,

    // We'll validate ZoneId in the service (safer than regex)
    String timezone,

    Boolean fitnessActive,

    // Accept #RRGGBB only
    @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "primaryColorHex must be #RRGGBB")
    String primaryColorHex,

    @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "secondaryColorHex must be #RRGGBB")
    String secondaryColorHex
) {}
