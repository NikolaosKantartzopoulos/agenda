package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.domain.UserTeam;
import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.common.enums.MembershipStatus;
import gr.rtlan.schedule.common.validation.Validator;
import org.springframework.stereotype.Component;

@Component
public class InviteMembershipStateValidator implements Validator<UserTeam> {

    @Override
    public void validate(UserTeam existingMembership) {
        if (existingMembership == null) {
            return;
        }
        if (existingMembership.getStatus() == MembershipStatus.ACTIVE) {
            throw TeamException.of(TeamErrorCode.MEMBERSHIP_ALREADY_MEMBER);
        }
        if (existingMembership.getStatus() == MembershipStatus.INVITED) {
            throw TeamException.of(TeamErrorCode.INVITE_ALREADY_SENT);
        }
    }
}
