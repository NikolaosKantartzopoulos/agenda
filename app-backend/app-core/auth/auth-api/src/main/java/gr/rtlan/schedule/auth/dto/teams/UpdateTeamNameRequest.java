package gr.rtlan.schedule.auth.dto.teams;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateTeamNameRequest(
    @NotBlank @Size(max = 64) String teamName
) {}
