package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.common.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ActiveTeamMembershipValidator implements Validator<ActiveTeamMembershipContext> {

    private final UserTeamRepository userTeamRepo;

    @Override
    public void validate(ActiveTeamMembershipContext context) {
        if (!userTeamRepo.userHasActiveMembership(context.username(), context.teamId())) {
            throw TeamException.of(TeamErrorCode.ACTIVE_TEAM_STATUS_NOT_ACTIVE);
        }
    }
}
