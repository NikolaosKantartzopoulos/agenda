package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.common.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueTeamNameValidator implements Validator<UniqueTeamNameContext> {

    private final AgendaApplicationTeamRepository teamRepo;

    @Override
    public void validate(UniqueTeamNameContext context) {
        teamRepo.findByTeamNameIgnoreCase(context.teamName().trim()).ifPresent(existing -> {
            if (context.excludeTeamIdOrNull() == null || !existing.getTeamId().equals(context.excludeTeamIdOrNull())) {
                throw TeamException.of(TeamErrorCode.TEAM_ALREADY_EXISTS);
            }
        });
    }
}
