package gr.rtlan.schedule.auth.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.auth.dto.teams.CreateTeamResponse;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.auth.service.TeamMembershipService;
import gr.rtlan.schedule.common.enums.TeamRole;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TeamMembershipApiImpl implements TeamMembershipApi {

    private final TeamMembershipService teamMembershipService;

    @Override
    public CreateTeamResponse createTeam(String creatorUsername, String teamName) {
        return teamMembershipService.createTeam(creatorUsername, teamName);
    }

    @Override
    public void renameTeam(String requester, UUID teamId, String newName) {
        teamMembershipService.renameTeam(requester, teamId, newName);
    }

    @Override
    public void deleteTeam(String requester, UUID teamId) {
        teamMembershipService.deleteTeam(requester, teamId);
    }

    @Override
    public List<TeamPublicInfoDto> listAllTeams(String username) {
        return teamMembershipService.listAllTeams(username);
    }

    @Override
    public List<TeamPublicInfoDto> listActiveTeams(String username) {
        return teamMembershipService.listActiveTeams(username);
    }

    @Override
    public List<TeamPublicInfoDto> listInvites(String username) {
        return teamMembershipService.listInvites(username);
    }

    @Override
    public void inviteUser(String inviterUsername, String targetUsername, UUID teamId, TeamRole role, String inviteNote) {
        teamMembershipService.inviteUser(inviterUsername, targetUsername, teamId, role, inviteNote);
    }

    @Override
    public void acceptInvite(String username, UUID teamId) {
        teamMembershipService.acceptInvite(username, teamId);
    }

    @Override
    public void declineInvite(String username, UUID teamId) {
        teamMembershipService.declineInvite(username, teamId);
    }

    @Override
    public void updateRoleForActiveMember(String adminUsername, String targetUsername, UUID teamId, TeamRole newRole) {
        teamMembershipService.updateRoleForActiveMember(adminUsername, targetUsername, teamId, newRole);
    }

    @Override
    public void removeActiveMember(String adminUsername, String targetUsername, UUID teamId) {
        teamMembershipService.removeActiveMember(adminUsername, targetUsername, teamId);
    }

    @Override
    public void setActiveTeam(String username, UUID teamId) {
        teamMembershipService.setActiveTeam(username, teamId);
    }
}
