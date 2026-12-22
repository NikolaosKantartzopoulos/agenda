package gr.rtlan.schedule.auth.dto.users;

import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.common.enums.TeamRole;

public record CurrentTeamDto(
    UUID teamId,
    String teamName,
    TeamRole currentUserRole,          // role of the *current* user in this team
    List<TeamMemberDto> teamMembers    // every member with their role
) {}
