package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.common.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MembershipTeamValidator implements Validator<UUID> {

    private final AgendaApplicationTeamRepository teamRepo;

    @Override
    public void validate(UUID teamId) {
        if (teamRepo.findById(teamId).isEmpty()) {
            throw TeamException.of(TeamErrorCode.TEAM_NOT_FOUND);
        }
    }

    public AgendaApplicationTeam requireTeam(UUID teamId) {
        return teamRepo.findById(teamId)
            .orElseThrow(() -> TeamException.of(TeamErrorCode.TEAM_NOT_FOUND));
    }
}
