package gr.rtlan.schedule.auth.dto.teams;

import gr.rtlan.schedule.common.enums.TeamRole;
import jakarta.validation.constraints.NotNull;

public record UpdateRoleRequest(
    @NotNull TeamRole role
) {}
