package gr.rtlan.schedule.auth.dto.teams;

import gr.rtlan.schedule.common.enums.TeamRole;
import jakarta.validation.constraints.NotBlank;

public record InviteRequest(
    @NotBlank String username,
    TeamRole role,
    String note
) {}
