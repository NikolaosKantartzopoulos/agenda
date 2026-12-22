package gr.rtlan.schedule.auth.security;

import java.util.Objects;
import java.util.UUID;

import gr.rtlan.schedule.auth.domain.UserTeam;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.common.enums.MembershipStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Enforces team-scoped authorization (active membership, invite flow, or per-user targets).
 */
@Service
@RequiredArgsConstructor
public class ActiveTeamMembershipService {

    private final UserTeamRepository userTeamRepository;
    private final ActiveTeamContext activeTeamContext;

    public void requireActiveMembership(String username, UUID teamId) {
        Objects.requireNonNull(teamId, "teamId");
        if (username == null || username.isBlank()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        if (!userTeamRepository.userHasActiveMembership(username, teamId)) {
            throw TeamException.of(TeamErrorCode.ACTIVE_TEAM_FORBIDDEN_NOT_MEMBER);
        }
    }

    public void requireActiveMembershipForCurrentUser(UUID teamId) {
        requireActiveMembership(activeTeamContext.requireCurrentUsername(), teamId);
    }

    /**
     * Accept / decline invite — user must be in INVITED state for the team.
     */
    public void requireInvitedMembershipForCurrentUser(UUID teamId) {
        Objects.requireNonNull(teamId, "teamId");
        String username = activeTeamContext.requireCurrentUsername();
        UserTeam ut = userTeamRepository.findByUsernameAndTeamId(username, teamId)
            .orElseThrow(() -> TeamException.of(TeamErrorCode.INVITE_NOT_PENDING, "No invitation for this team"));
        if (ut.getStatus() != MembershipStatus.INVITED) {
            throw TeamException.of(TeamErrorCode.INVITE_NOT_PENDING);
        }
    }

    /**
     * Targets are per signed-in user within a team.
     */
    public void requireActiveMemberAndMatchingUser(UUID teamId, String pathUsername) {
        String actor = activeTeamContext.requireCurrentUsername();
        requireActiveMembership(actor, teamId);
        if (pathUsername == null || !pathUsername.equals(actor)) {
            throw TeamException.of(
                TeamErrorCode.ACTIVE_TEAM_FORBIDDEN_NOT_MEMBER,
                "Cannot access another user's targets"
            );
        }
    }

}
