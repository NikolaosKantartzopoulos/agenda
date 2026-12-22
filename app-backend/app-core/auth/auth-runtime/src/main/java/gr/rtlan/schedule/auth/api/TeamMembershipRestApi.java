package gr.rtlan.schedule.auth.api;

import gr.rtlan.schedule.auth.dto.teams.CreateTeamRequest;
import gr.rtlan.schedule.auth.dto.teams.CreateTeamResponse;
import gr.rtlan.schedule.auth.dto.teams.InviteRequest;
import gr.rtlan.schedule.auth.dto.teams.SetActiveTeamRequest;
import gr.rtlan.schedule.auth.dto.teams.UpdateRoleRequest;
import gr.rtlan.schedule.auth.dto.teams.UpdateTeamNameRequest;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.common.openapi.StandardBadRequestResponse;
import gr.rtlan.schedule.common.openapi.StandardNoContentResponse;
import gr.rtlan.schedule.common.openapi.StandardSecuredResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Validated
@Tag(name = "auth-teams-api", description = "Team membership Rest API")
public class TeamMembershipRestApi {

    private final TeamMembershipApi teamMembershipApi;

    @PostMapping("/teams")
    @ResponseStatus(HttpStatus.CREATED)
    @StandardSecuredResponses
    @StandardBadRequestResponse
    @Operation(summary = "Create a new team", description = "Create a new team")
    public CreateTeamResponse createTeam(@CurrentUsername String username, @Valid @RequestBody CreateTeamRequest body) {
        return teamMembershipApi.createTeam(username, body.teamName());
    }

    @PostMapping("/teams/{teamId}/invites")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardBadRequestResponse
    @StandardNoContentResponse("Invite sent")
    @Operation(summary = "Invite a user to a team", description = "Invite a user to a team")
    public void inviteUserToTeam(
        @CurrentUsername String username,
        @PathVariable @NotNull UUID teamId,
        @Valid @RequestBody InviteRequest body
    ) {
        teamMembershipApi.inviteUser(username, body.username(), teamId, body.role(), body.note());
    }

    @PostMapping("/teams/{teamId}/invites/accept")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Invite accepted")
    @Operation(summary = "Accept a team invite", description = "Accept a team invite")
    public void acceptInvite(@CurrentUsername String username, @PathVariable @NotNull UUID teamId) {
        teamMembershipApi.acceptInvite(username, teamId);
    }

    @PostMapping("/teams/{teamId}/invites/decline")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Invite declined")
    @Operation(summary = "Decline a team invite", description = "Decline a team invite")
    public void declineInvite(@CurrentUsername String username, @PathVariable @NotNull UUID teamId) {
        teamMembershipApi.declineInvite(username, teamId);
    }

    @PostMapping("/teams/{teamId}/members/{username}/role")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Role updated")
    @Operation(summary = "Update a team member role", description = "Update a team member role")
    public void updateMemberRole(
        @CurrentUsername String currentUsername,
        @PathVariable @NotNull UUID teamId,
        @PathVariable @NotBlank String username,
        @Valid @RequestBody UpdateRoleRequest body
    ) {
        teamMembershipApi.updateRoleForActiveMember(currentUsername, username, teamId, body.role());
    }

    @PostMapping("/teams/{teamId}/members/{username}/remove")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Member removed")
    @Operation(summary = "Remove a member from a team", description = "Remove a member from a team")
    public void removeMember(
        @CurrentUsername String currentUsername,
        @PathVariable @NotNull UUID teamId,
        @PathVariable @NotBlank String username
    ) {
        teamMembershipApi.removeActiveMember(currentUsername, username, teamId);
    }

    @PostMapping("/users/me/active-team")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Active team updated")
    @Operation(summary = "Set the current user's active team", description = "Set the current user's active team")
    public void setActiveTeam(@CurrentUsername String username, @Valid @RequestBody SetActiveTeamRequest body) {
        teamMembershipApi.setActiveTeam(username, body.teamId());
    }

    @GetMapping("/users/me/teams")
    @StandardSecuredResponses
    @Operation(summary = "List all teams for the current user", description = "List all teams for the current user")
    public List<TeamPublicInfoDto> listAllTeams(@CurrentUsername String username) {
        return teamMembershipApi.listAllTeams(username);
    }

    @GetMapping("/users/me/teams/active")
    @StandardSecuredResponses
    @Operation(summary = "List active teams for the current user", description = "List active teams for the current user")
    public List<TeamPublicInfoDto> listActiveTeams(@CurrentUsername String username) {
        return teamMembershipApi.listActiveTeams(username);
    }

    @GetMapping("/users/me/teams/invites")
    @StandardSecuredResponses
    @Operation(summary = "List pending team invites for the current user", description = "List pending team invites for the current user")
    public List<TeamPublicInfoDto> listInvites(@CurrentUsername String username) {
        return teamMembershipApi.listInvites(username);
    }

    @PatchMapping("/teams/{teamId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Team renamed")
    @Operation(summary = "Rename a team", description = "Rename a team")
    public void renameTeam(
        @CurrentUsername String username,
        @PathVariable @NotNull UUID teamId,
        @Valid @RequestBody UpdateTeamNameRequest body
    ) {
        teamMembershipApi.renameTeam(username, teamId, body.teamName());
    }

    @DeleteMapping("/teams/{teamId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @StandardSecuredResponses
    @StandardNoContentResponse("Team deleted")
    @Operation(summary = "Delete a team", description = "Delete a team")
    public void deleteTeam(@CurrentUsername String username, @PathVariable @NotNull UUID teamId) {
        teamMembershipApi.deleteTeam(username, teamId);
    }
}
