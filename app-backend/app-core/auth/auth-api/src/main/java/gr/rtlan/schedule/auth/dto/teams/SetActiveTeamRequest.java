package gr.rtlan.schedule.auth.dto.teams;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record SetActiveTeamRequest(
    @NotNull UUID teamId
) {}
