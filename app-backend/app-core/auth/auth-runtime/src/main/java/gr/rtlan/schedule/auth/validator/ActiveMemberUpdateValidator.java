package gr.rtlan.schedule.auth.validator;

import gr.rtlan.schedule.auth.errors.TeamErrorCode;
import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.common.validation.Validator;
import org.springframework.stereotype.Component;

@Component
public class ActiveMemberUpdateValidator implements Validator<Integer> {

    @Override
    public void validate(Integer updatedRowCount) {
        if (updatedRowCount == null || updatedRowCount != 1) {
            throw TeamException.of(TeamErrorCode.MEMBERSHIP_NOT_ACTIVE);
        }
    }
}
