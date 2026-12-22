package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.common.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MembershipUserValidator implements Validator<String> {

    private final AgendaApplicationUserRepository userRepo;

    @Override
    public void validate(String username) {
        if (userRepo.findByUsername(username).isEmpty()) {
            throw TeamException.of(TeamErrorCode.MEMBERSHIP_TARGET_NOT_FOUND);
        }
    }

    public AgendaApplicationUser requireUser(String username) {
        return userRepo.findByUsername(username)
            .orElseThrow(() -> TeamException.of(TeamErrorCode.MEMBERSHIP_TARGET_NOT_FOUND));
    }
}
