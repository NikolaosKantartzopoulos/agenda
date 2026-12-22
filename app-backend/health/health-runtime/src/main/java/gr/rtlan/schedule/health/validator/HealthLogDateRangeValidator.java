package gr.rtlan.schedule.health.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import org.springframework.stereotype.Component;

@Component
public class HealthLogDateRangeValidator implements Validator<HealthLogDateRangeContext> {

    @Override
    public void validate(HealthLogDateRangeContext context) {
        if (context.from().isAfter(context.to())) {
            throw HealthException.of(HealthErrorCode.LOG_DATE_MISMATCH, "from must be on or before to");
        }
    }
}
