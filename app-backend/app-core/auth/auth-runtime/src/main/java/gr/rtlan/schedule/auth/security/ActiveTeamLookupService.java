package gr.rtlan.schedule.auth.security;

import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ActiveTeamLookupService {

    private final AuthenticatedUserLookupService authenticatedUserLookup;
    private final UserTeamRepository userTeamRepository;

    @Transactional(readOnly = true)
    public UUID resolveActiveTeamId(String username) {
        AgendaApplicationUser user = authenticatedUserLookup.requireByUsername(username);

        var team = user.getCurrentlyActiveTeam();
        if (team == null) {
            throw TeamException.of(TeamErrorCode.ACTIVE_TEAM_NOT_SET);
        }

        UUID teamId = team.getTeamId();
        if (!userTeamRepository.userHasActiveMembership(username, teamId)) {
            throw TeamException.of(TeamErrorCode.ACTIVE_TEAM_FORBIDDEN_NOT_MEMBER);
        }
        return teamId;
    }
}
