package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.common.enums.TeamRole;
import gr.rtlan.schedule.common.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TeamActiveAdminRoleValidator implements Validator<TeamAdminRoleContext> {

    private final UserTeamRepository userTeamRepo;

    @Override
    public void validate(TeamAdminRoleContext context) {
        TeamRole role = userTeamRepo.findActiveRole(context.username(), context.teamId())
            .orElseThrow(() -> TeamException.of(TeamErrorCode.ACTIVE_TEAM_FORBIDDEN_NOT_MEMBER));
        if (role != TeamRole.TEAM_ROLE_ADMIN) {
            throw TeamException.of(TeamErrorCode.TEAM_DELETE_FORBIDDEN_NOT_ADMIN);
        }
    }
}
