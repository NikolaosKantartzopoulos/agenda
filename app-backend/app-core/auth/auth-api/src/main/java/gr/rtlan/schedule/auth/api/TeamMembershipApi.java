package gr.rtlan.schedule.auth.api;

import gr.rtlan.schedule.auth.dto.teams.CreateTeamResponse;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.common.enums.TeamRole;

import java.util.List;
import java.util.UUID;

public interface TeamMembershipApi {

    CreateTeamResponse createTeam(String creatorUsername, String teamName);

    void renameTeam(String requester, UUID teamId, String newName);

    void deleteTeam(String requester, UUID teamId);

    List<TeamPublicInfoDto> listAllTeams(String username);

    List<TeamPublicInfoDto> listActiveTeams(String username);

    List<TeamPublicInfoDto> listInvites(String username);

    void inviteUser(String inviterUsername, String targetUsername, UUID teamId, TeamRole role, String inviteNote);

    void acceptInvite(String username, UUID teamId);

    void declineInvite(String username, UUID teamId);

    void updateRoleForActiveMember(String adminUsername, String targetUsername, UUID teamId, TeamRole newRole);

    void removeActiveMember(String adminUsername, String targetUsername, UUID teamId);

    void setActiveTeam(String username, UUID teamId);
}
