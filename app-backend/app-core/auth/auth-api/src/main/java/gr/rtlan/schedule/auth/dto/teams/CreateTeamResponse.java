package gr.rtlan.schedule.auth.dto.teams;

import java.util.UUID;

public record CreateTeamResponse(
    UUID teamId,
    String teamName
) {}
