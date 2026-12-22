package gr.rtlan.schedule.shopping.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import org.springframework.stereotype.Component;

@Component
public class ShoppingRequestTeamIdValidator implements Validator<ShoppingRequestTeamIdContext> {

    @Override
    public void validate(ShoppingRequestTeamIdContext context) {
        if (context.requestTeamId() == null || !context.requestTeamId().equals(context.pathTeamId())) {
            throw ShoppingException.of(ShoppingErrorCode.VALIDATION_TEAM_ID_MISMATCH);
        }
    }
}
