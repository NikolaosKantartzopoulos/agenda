package gr.rtlan.schedule.auth.dto.teams;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTeamRequest(
    @NotBlank @Size(max = 32) String teamName
) {}
